"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { CalendarDays, CheckCircle2, Copy, Loader2, Mail, MessageCircle, Phone } from "lucide-react";
import { whatsappLink } from "../story/content";
import { CONTACT_BUDGETS, CONTACT_EMAIL, CONTACT_INTERESTS, CONTACT_LIMITS, formatContactMessage, validateContactMessage } from "../lib/contact";

const channels = [
  { Icon: MessageCircle, label: "WhatsApp", value: "+92 311 542 7994", href: whatsappLink("Hi Ali, I found you through your portfolio.") },
  { Icon: Phone, label: "Phone", value: "+92 311 542 7994", href: "tel:+923115427994" },
  { Icon: GithubIcon, label: "GitHub", value: "AliHa7an", href: "https://github.com/AliHa7an" },
  { Icon: LinkedinIcon, label: "LinkedIn", value: "in/ali-ha7an", href: "https://www.linkedin.com/in/ali-ha7an/" },
];

type Status = { type: "success" | "error" | "info"; text: string } | null;
type Channel = "direct" | "email" | "whatsapp";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState(CONTACT_INTERESTS[0]);
  const [budget, setBudget] = useState(CONTACT_BUDGETS[0]);
  const [details, setDetails] = useState("");
  const [website, setWebsite] = useState("");
  const [copied, setCopied] = useState(false);
  const [channel, setChannel] = useState<Channel>("direct");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  useEffect(()=>{
    const apply=(e:Event)=>{
      const brief=(e as CustomEvent<{interest:string;details:string}>).detail;
      if (!CONTACT_INTERESTS.includes(brief.interest)) return;
      setInterest(brief.interest);
      setDetails(previous=> previous && !previous.startsWith("Hi Ali, I'd like to enquire") ? (brief.details+"\n"+previous).slice(0,1500) : brief.details);
      setStatus(null);
      setChannel("direct");
    };
    window.addEventListener("briefReady",apply);
    return ()=>window.removeEventListener("briefReady",apply);
  },[]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const fields = { name, email, interest, budget, details, website };
    const validated = validateContactMessage(fields);
    if (!validated.ok) return setStatus({ type: "error", text: validated.error });

    const message = formatContactMessage(validated.message);
    setStatus(null);
    if (channel === "email") {
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Portfolio enquiry: " + interest)}&body=${encodeURIComponent(message)}`;
      setStatus({ type: "info", text: "The email draft is ready to open in your email app. Review and send it there." });
      return;
    }
    if (channel === "whatsapp") {
      const link = document.createElement("a");
      link.href = whatsappLink(message);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.click();
      setStatus({ type: "info", text: "Review and send your message in WhatsApp." });
      return;
    }
    if (!["https:", "http:"].includes(window.location.protocol)) {
      return setStatus({ type: "info", text: "Direct delivery is unavailable in this offline preview. Choose Email draft or WhatsApp draft to contact me." });
    }

    setSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(15000),
      });
      const result: unknown = await response.json();
      if (!result || typeof result !== "object" || !("ok" in result) || !("message" in result) || typeof result.message !== "string") throw new Error("Unexpected contact response.");
      if (response.ok && result.ok === true) {
        setStatus({ type: "success", text: result.message });
        setName(""); setEmail(""); setInterest(CONTACT_INTERESTS[0]); setBudget(CONTACT_BUDGETS[0]); setDetails(""); setWebsite("");
      } else {
        setStatus({ type: "error", text: result.message });
      }
    } catch {
      setStatus({ type: "error", text: "Direct email delivery could not be confirmed. Your message is still here — try again, or use Email draft or WhatsApp draft instead." });
    } finally {
      setSending(false);
    }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(CONTACT_EMAIL); setCopied(true); }
    catch { setCopied(false); }
  };
  return (
    <section id="contact" className="section">
      <div className="container-x contact-studio">
        <div className="contact-intro">
          <p className="studio-kicker">Start something</p>
          <h2 className="display text-[clamp(2.75rem,5.8vw,5rem)]">Let’s build what’s next.</h2>
          <p className="mt-5 text-lg text-fg-soft">A new product, a broken feature, an app launch, or a growing online business. Tell me what you’re working on and I’ll help you find the next step.</p>
          <Link href="/#estimate" onClick={()=>window.dispatchEvent(new CustomEvent("plan",{detail:"consultation"}))} className="btn btn-primary mt-7"><CalendarDays size={20} aria-hidden /> $5 consultation · 10 min</Link>
          <div className="email-line mt-6">
            <a href={`mailto:${CONTACT_EMAIL}`}><Mail size={20} aria-hidden /> {CONTACT_EMAIL}</a>
            <button className="btn btn-quiet" type="button" aria-label="Copy email address" onClick={copy}><Copy size={16} aria-hidden /> {copied ? "Copied" : "Copy"}</button>
          </div>
          <ul className="contact-channels">
            {channels.map(({ Icon, label, value, href }) => (
              <li key={label}>
                <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                  <Icon size={20} aria-hidden /><span><small>{label}</small><strong>{value}</strong></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <form className="contact-form" onSubmit={submit} aria-busy={sending} aria-describedby="contact-form-note">
          <h3 className="display text-3xl">Tell me about your project</h3>
          <p className="mb-3 text-sm text-muted">Your details are used to respond to this enquiry. <Link className="link underline" href="/privacy">Privacy policy</Link></p>
          <fieldset disabled={sending}>
            <div className="contact-form-row">
              <div><label htmlFor="contact-name">Your name</label><input id="contact-name" name="name" required value={name} onChange={(e) => setName(e.target.value)} maxLength={CONTACT_LIMITS.name} placeholder="Name" autoComplete="name" /></div>
              <div><label htmlFor="contact-email">Email</label><input id="contact-email" name="email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={CONTACT_LIMITS.email} placeholder="you@email.com" autoComplete="email" /></div>
            </div>
            <label htmlFor="contact-interest">What can I help you with?</label>
            <select id="contact-interest" name="interest" value={interest} onChange={(e) => setInterest(e.target.value)}>{CONTACT_INTERESTS.map((service) => <option key={service}>{service}</option>)}</select>
            <label htmlFor="contact-budget">Budget (USD)</label>
            <select id="contact-budget" name="budget" value={budget} onChange={(e) => setBudget(e.target.value)}>{CONTACT_BUDGETS.map((value) => <option key={value}>{value}</option>)}</select>
            <label htmlFor="contact-details">Project details</label>
            <textarea id="contact-details" name="details" required rows={4} value={details} onChange={(e) => setDetails(e.target.value)} maxLength={CONTACT_LIMITS.details} placeholder="A little about your goal, requirements and timeline…" />
            <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
              <label htmlFor="contact-website">Leave this field empty</label>
              <input type="text" tabIndex={-1} id="contact-website" name="website" autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            <label htmlFor="contact-channel">Send via</label>
            <select id="contact-channel" value={channel} onChange={(e) => { setChannel(e.target.value as Channel); setStatus(null); }}><option value="direct">Send directly by email</option><option value="email">Email draft</option><option value="whatsapp">WhatsApp draft</option></select>
            <button className="btn btn-primary w-full justify-center mt-5" disabled={sending} type="submit">
              {sending ? <Loader2 size={20} className="animate-spin" aria-hidden /> : channel === "whatsapp" ? <MessageCircle size={20} aria-hidden /> : <Mail size={20} aria-hidden />}
              {sending ? "Sending…" : channel === "direct" ? "Send message" : channel === "email" ? "Open email draft" : "Open WhatsApp draft"}
            </button>
          </fieldset>
          <p id="contact-form-note" className="mt-3 text-sm text-muted">{channel === "direct" ? "Send your enquiry to my inbox. No account or payment is required." : "Review and send the message in your own app."}</p>
          <div role="status" aria-live="polite" aria-atomic="true">
            {status && <p className={`contact-result contact-result--${status.type} mt-4 flex items-start gap-2 rounded-xl border border-line-strong p-3 text-sm text-fg-soft`}>
              {status.type === "success" && <CheckCircle2 className="shrink-0" size={18} aria-hidden />}
              {status.text}
            </p>}
          </div>
        </form>
      </div>
    </section>
  );
}
