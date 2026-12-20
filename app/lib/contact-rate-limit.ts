import { createHash } from "node:crypto";

const limits = [
  { name: "ip", max: 4, windowMs: 10 * 60 * 1000 },
  { name: "email", max: 3, windowMs: 60 * 60 * 1000 },
  { name: "all", max: 60, windowMs: 60 * 60 * 1000 },
] as const;
const local = new Map<string, number>();
let localCleanupAt = 0;

function anonymize(key: string) {
  return createHash("sha256").update(key.toLowerCase()).digest("hex");
}

function limitKeys(ip: string, email: string, now: number) {
  return limits.map(({ name, max, windowMs }) => ({
    key: `portfolio:contact:v1:${name}:${name === "all" ? "global" : anonymize(name === "email" ? email : ip)}:${Math.floor(now / windowMs)}`,
    max,
    ttl: Math.ceil((windowMs - now % windowMs) / 1000) + 1,
  }));
}

type LimitKeys = ReturnType<typeof limitKeys>;

// Single Redis transaction: if any quota is exhausted, none are incremented.
const lua = `
for i, key in ipairs(KEYS) do
  if tonumber(redis.call("GET", key) or "0") >= tonumber(ARGV[(i-1)*2+1]) then
    return 0
  end
end
for i, key in ipairs(KEYS) do
  if redis.call("INCR", key) == 1 then
    redis.call("EXPIRE", key, tonumber(ARGV[(i-1)*2+2]))
  end
end
return 1`;

const expiry = new Map<string, number>();

function localLimit(keys: LimitKeys, now: number): boolean {
  if (now >= localCleanupAt) {
    for (const [key, expires] of expiry) {
      if (expires <= now) { local.delete(key); expiry.delete(key); }
    }
    localCleanupAt = now + 60_000;
  }
  if (keys.some(({ key, max }) => (local.get(key) || 0) >= max)) return false;
  // Bound memory even during unusual traffic; fail closed until cleanup.
  if (local.size >= 10_000) return false;
  for (const { key, ttl } of keys) {
    local.set(key, (local.get(key) || 0) + 1);
    expiry.set(key, now + ttl * 1000);
  }
  return true;
}

export async function allowContactRequest(request: Request, email: string): Promise<boolean> {
  // Use these fields only behind a deployment proxy which overwrites them.
  // See docs/contact-email.md for how to configure trusted proxy/edge limits.
  const ip = (request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
  const now = Date.now();
  const keys = limitKeys(ip, email, now);
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!redisUrl && !redisToken) return localLimit(keys, now);
  if (!redisUrl || !redisToken) throw new Error("Incomplete rate limiter configuration.");
  const command = ["EVAL", lua, keys.length, ...keys.map(({ key }) => key), ...keys.flatMap(({ max, ttl }) => [max, ttl])];
  const response = await fetch(redisUrl.replace(/\/$/, ""), {
    method: "POST",
    headers: { Authorization: `Bearer ${redisToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) throw new Error("Rate limiter unavailable.");
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("result" in data) || (data.result !== 0 && data.result !== 1)) throw new Error("Invalid rate limiter response.");
  return data.result === 1;
}
