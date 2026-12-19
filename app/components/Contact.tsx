"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { CalendarDays, Copy, Mail, MessageCircle, Phone } from "lucide-react";
import { whatsappLink } from "../story/content";
import { SERVICES } from "../story/services";

const channels = [
  { Icon: MessageCircle, label: "WhatsApp", value: "+92 311 542 7994", href: whatsappLink("Hi Ali, I found you through your portfolio.") },
  { Icon: Phone, label: "Phone", value: "+92 311 542 7994", href: "tel:+923115427994" },
  { Icon: GithubIcon, label: "GitHub", value: "AliHa7an", href: "https://github.com/AliHa7an" },
  { Icon: LinkedinIcon, label: "LinkedIn", value: "in/ali-ha7an", href: "https://www.linkedin.com/in/ali-ha7an/" },
];

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState("General project enquiry");
  const [budget, setBudget] = useState("Not decided");
  const [details, setDetails] = useState("");
  const [copied, setCopied] = useState(false);
  const [channel, setChannel] = useState("WhatsApp");
  const message = () => `Hi Ali, I found your portfolio.\n\nName: ${name}\nEmail: ${email}\nInterested in: ${interest}\nBudget: ${budget}\n\nProject details:\n${details}`;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = message();
    if (channel === "Email") {
      window.location.href = `mailto:alihexan@gmail.com?subject=${encodeURIComponent("Portfolio inquiry: " + interest)}&body=${encodeURIComponent(text)}`;
    } else {
      const a = document.createElement("a");
      a.href = whatsappLink(text);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.click();
    }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText("alihexan@gmail.com"); setCopied(true); }
    catch { setCopied(false); }
  };
  return (
    <section id="contact" className="section">
      <div className="container-x contact-studio">
        <div className="contact-intro">
          <p className="studio-kicker">Start something</p>
          <h2 className="display text-[clamp(2.75rem,5.8vw,5rem)]">Let’s build what’s next.</h2>
          <p className="mt-5 text-lg text-fg-soft">A new product, a broken feature, an app launch, or a growing online business. Tell me what you’re working on and I’ll help you find the next step.</p>
          <Link href="/#estimate" className="btn btn-primary mt-7"><CalendarDays size={20} aria-hidden /> $5 consultation · 10 min</Link>
          <div className="email-line mt-6">
            <a href="mailto:alihexan@gmail.com"><Mail size={20} aria-hidden /> alihexan@gmail.com</a>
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
        <form className="contact-form" onSubmit={submit}>
          <h3 className="display text-3xl">Tell me about your project</h3>
          <div className="contact-form-row">
            <div><label htmlFor="contact-name">Your name</label><input id="contact-name" required value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="Name" autoComplete="name" /></div>
            <div><label htmlFor="contact-email">Email</label><input id="contact-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} placeholder="you@email.com" autoComplete="email" /></div>
          </div>
          <label htmlFor="contact-interest">What can I help you with?</label>
          <select id="contact-interest" value={interest} onChange={(e) => setInterest(e.target.value)}><option>General project enquiry</option><option>Hiring or contract role</option>{SERVICES.map((s) => <option key={s.id}>{s.title}</option>)}</select>
          <label htmlFor="contact-budget">Budget (USD)</label>
          <select id="contact-budget" value={budget} onChange={(e) => setBudget(e.target.value)}>{["Not decided", "Under $100", "$100–$500", "$500–$1,500", "$1,500–$5,000", "$5,000+"].map((b) => <option key={b}>{b}</option>)}</select>
          <label htmlFor="contact-details">Project details</label>
          <textarea id="contact-details" required rows={4} value={details} onChange={(e) => setDetails(e.target.value)} maxLength={1500} placeholder="A little about your goal, requirements and timeline…" />
          <label htmlFor="contact-channel">Send via</label>
          <select id="contact-channel" value={channel} onChange={(e) => setChannel(e.target.value)}><option>WhatsApp</option><option>Email</option></select>
          <button className="btn btn-primary w-full justify-center mt-5" type="submit">{channel === "WhatsApp" ? <MessageCircle size={20} aria-hidden /> : <Mail size={20} aria-hidden />} Open {channel} draft</button>
          <p className="mt-3 text-sm text-muted">Review and send the message in your own app. No account or payment is required here.</p>
        </form>
      </div>
    </section>
  );
}
