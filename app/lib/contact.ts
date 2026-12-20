import { SERVICES } from "../story/services";

export const CONTACT_EMAIL = "alihexan@gmail.com";
export const CONTACT_INTERESTS = ["General project enquiry", "Hiring or contract role", ...SERVICES.map((service) => service.title)];
export const CONTACT_BUDGETS = ["Not decided", "Under $100", "$100–$500", "$500–$1,500", "$1,500–$5,000", "$5,000+"];
export const CONTACT_LIMITS = { name: 100, email: 200, details: 1500, body: 16 * 1024 } as const;

export type ContactMessage = {
  name: string;
  email: string;
  interest: string;
  budget: string;
  details: string;
};

type ContactValidation = { ok: true; message: ContactMessage } | { ok: false; error: string };

export function isContactEmail(value: string) {
  return value.length <= CONTACT_LIMITS.email && /^[^\s@<>,";:\\()[\]\x00-\x1f\x7f]+@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/.test(value);
}

export function validateContactMessage(raw: unknown): ContactValidation {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ok: false, error: "Please complete all required fields." };
  const record = raw as Record<string, unknown>;
  const read = (key: string) => typeof record[key] === "string" ? record[key].trim() : "";
  const name = read("name");
  const email = read("email");
  const interest = read("interest");
  const budget = read("budget");
  const details = read("details");
  // Accept international names; reject control codes and untrusted header content.
  if (!name || name.length > CONTACT_LIMITS.name || /[\x00-\x1f\x7f]/.test(name)) return { ok: false, error: "Please enter a valid name." };
  if (!isContactEmail(email)) return { ok: false, error: "Please enter a valid email address." };
  if (!CONTACT_INTERESTS.includes(interest) || !CONTACT_BUDGETS.includes(budget)) return { ok: false, error: "Please select a valid service and budget." };
  if (!details || details.length > CONTACT_LIMITS.details || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(details)) return { ok: false, error: "Please enter your project details (up to 1,500 characters)." };
  if (typeof record.website !== "undefined" && (typeof record.website !== "string" || record.website.trim())) return { ok: false, error: "This message could not be accepted. Please contact me directly by email." };
  return { ok: true, message: { name, email, interest, budget, details } };
}

export function formatContactMessage(message: ContactMessage) {
  return `Hi Ali, I found your portfolio.\n\nName: ${message.name}\nEmail: ${message.email}\nInterested in: ${message.interest}\nBudget: ${message.budget}\n\nProject details:\n${message.details}`;
}
