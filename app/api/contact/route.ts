import { createHash } from "node:crypto";
import { CONTACT_EMAIL, CONTACT_LIMITS, formatContactMessage, isContactEmail, validateContactMessage } from "../../lib/contact";
import { allowContactRequest } from "../../lib/contact-rate-limit";

export const runtime = "nodejs";

function respond(status: number, body: { ok: boolean; message: string }, extraHeaders: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extraHeaders } });
}

function allowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin === "null" || request.headers.get("sec-fetch-site") === "cross-site") return false;
  const additionalOrigins = (process.env.CONTACT_ALLOWED_ORIGINS || "").split(",").map((entry) => entry.trim()).filter(Boolean);
  return origin === new URL(request.url).origin || additionalOrigins.includes(origin);
}

async function readBoundedBody(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > CONTACT_LIMITS.body) throw new RangeError("Body too large.");
  if (!request.body) throw new SyntaxError("Missing body.");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > CONTACT_LIMITS.body) {
        await reader.cancel();
        throw new RangeError("Body too large.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const buffer = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { buffer.set(chunk, offset); offset += chunk.length; }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(buffer)) as unknown;
}

export async function POST(request: Request) {
  if (!allowedOrigin(request)) return respond(403, { ok: false, message: "This form can only be sent from the portfolio website." });
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return respond(415, { ok: false, message: "Unsupported message format." });

  let raw: unknown;
  try { raw = await readBoundedBody(request); }
  catch (error) {
    return respond(error instanceof RangeError ? 413 : 400, { ok: false, message: error instanceof RangeError ? "Your message is too large. Please shorten it." : "Your message could not be read. Please try again." });
  }
  const checked = validateContactMessage(raw);
  if (!checked.ok) return respond(400, { ok: false, message: checked.error });

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  const to = (process.env.CONTACT_TO_EMAIL || CONTACT_EMAIL).trim();
  // CONTACT_FROM_EMAIL is deliberately an address only; the display name is fixed.
  if (!apiKey || !from || !isContactEmail(from) || !isContactEmail(to)) return respond(503, { ok: false, message: "Direct email delivery is not configured right now. Please use the email or WhatsApp draft instead." });

  try {
    if (!await allowContactRequest(request, checked.message.email)) return respond(429, { ok: false, message: "Too many messages have been submitted. Please wait or contact me directly." }, { "Retry-After": "3600" });
  } catch {
    console.error("Contact rate limiter temporarily unavailable.");
    return respond(503, { ok: false, message: "Direct email is temporarily unavailable. Please use the email or WhatsApp draft instead." });
  }

  const message = checked.message;
  // A retry with identical payload inside the same minute cannot duplicate a Resend send.
  const idempotencyKey = createHash("sha256").update(JSON.stringify(message)).update(String(Math.floor(Date.now() / 60000))).digest("hex");
  try {
    const provider = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `portfolio-contact/${idempotencyKey}`,
      },
      body: JSON.stringify({
        from: `Ali Hassan Portfolio <${from}>`,
        to: [to],
        reply_to: message.email,
        subject: `Portfolio enquiry: ${message.interest}`,
        text: formatContactMessage(message),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!provider.ok) {
      console.error("Contact email provider rejected request:", provider.status);
      return respond(502, { ok: false, message: "Direct email delivery could not be confirmed. Please try again or use a draft." });
    }
    const result: unknown = await provider.json();
    if (!result || typeof result !== "object" || !("id" in result) || typeof result.id !== "string" || !result.id) {
      return respond(502, { ok: false, message: "Direct email delivery could not be confirmed. Please try again or use a draft." });
    }
    return respond(200, { ok: true, message: "Your message has been accepted for email delivery. Thank you — I'll be in touch." });
  } catch {
    console.error("Contact email provider temporarily unavailable.");
    return respond(502, { ok: false, message: "Direct email delivery could not be confirmed. Please try again or use a draft." });
  }
}
