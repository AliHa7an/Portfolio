"use client";

import { useState } from "react";
import { Bot, CalendarDays, Check, Code, Globe, MessageCircle, Smartphone, Store } from "lucide-react";
import { whatsappLink } from "../story/content";
import { APPROVAL_NOTE, CATEGORIES, MILESTONES, SERVICES, rateLabel, type Service } from "../story/services";

const icons = { Development: Code, "AI & automation": Bot, "E-commerce": Store, "App publishing": Smartphone, Consulting: CalendarDays };
const plural = (billing: Service["billing"]) => billing === "10 minutes" ? "10-minute blocks" : billing === "hour" ? "Hours" : billing === "listing" ? "Listings" : billing === "task" ? "Tasks" : "Projects";

export default function Services() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState("consultation");
  const [units, setUnits] = useState(1);
  const [notes, setNotes] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const service = SERVICES.find((s) => s.id === selected) ?? SERVICES[0];
  const total = service.rate === null ? null : service.rate * units;
  const featured = ["consultation", "website", "webapp", "mobile", "ai", "shopify", "etsy-listing", "daraz", "play"];
  const matching = SERVICES.filter((s) => category === "All" || s.category === category);
  const visible = category === "All" && !showAll ? featured.map((id) => SERVICES.find((s) => s.id === id)!) : matching;
  const isCall = service.id === "consultation";
  const hire = (s: Service) => {
    setSelected(s.id);
    setUnits(1);
    document.getElementById("estimate")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
  };
  const request = [
    `Hi Ali, I'd like to enquire about ${service.title}.`,
    total === null ? "Please send me a custom quote." : `Quantity: ${units} ${service.billing === "10 minutes" ? "10-minute block(s)" : service.billing + "(s)"}. Estimated budget: $${total} USD.`,
    isCall && preferredTime ? `Preferred time (please confirm availability): ${preferredTime}` : "",
    notes.trim() ? `Requirements: ${notes.trim()}` : "",
    "Please confirm scope, price, timing and next steps.",
  ].filter(Boolean).join("\n");

  return (
    <section id="services" className="section service-market">
      <div className="container-x">
        <div className="service-heading">
          <div>
            <p className="studio-kicker">Work with me</p>
            <h2 className="display text-[clamp(2.5rem,5.2vw,4.4rem)]">One partner. Many ways to build.</h2>
            <p className="mt-4 max-w-[64ch] text-lg text-fg-soft">From a focused consultation to a full product launch, choose what you need and request a clear quote before we start.</p>
          </div>
          <button className="btn btn-primary" onClick={() => hire(SERVICES[0])}><CalendarDays size={18} aria-hidden /> Book a $5 call</button>
        </div>
        <div className="service-filters" role="group" aria-label="Filter services">
          {CATEGORIES.map((c) => <button type="button" key={c} aria-pressed={category === c} onClick={() => { setCategory(c); setShowAll(false); }}>{c}</button>)}
        </div>
        <div className="service-grid">
          {visible.map((s) => {
            const Icon = icons[s.category] ?? Globe;
            return <article key={s.id} className="service-card">
              <div className="service-card-top"><span className="service-icon"><Icon size={22} aria-hidden /></span><span className="service-category">{s.category}</span></div>
              <h3>{s.title}</h3>
              <p className="service-description">{s.summary}</p>
              <div className="service-price">{rateLabel(s)} {s.rate !== null && <small>/ {s.billing}</small>}</div>
              <ul>{s.included.map((item) => <li key={item}><Check size={16} aria-hidden />{item}</li>)}</ul>
              <button type="button" className="btn btn-quiet" onClick={() => hire(s)}>{s.id === "consultation" ? "Choose call length" : "Request this service"}</button>
            </article>;
          })}
        </div>
        {category === "All" && <div className="service-expand"><button type="button" className="btn btn-quiet" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>{showAll ? "Show featured services" : `Show all ${SERVICES.length} services`}</button></div>}
        <div id="estimate" className="estimate-panel">
          <div className="estimate-inputs">
            <p className="studio-kicker">Project planner</p>
            <h3 className="display text-4xl md:text-5xl">Build your estimate.</h3>
            <p className="mt-3 text-fg-soft">Choose a service and send your requirements directly to me on WhatsApp.</p>
            <label htmlFor="service-select">Service</label>
            <select id="service-select" value={service.id} onChange={(e) => { setSelected(e.target.value); setUnits(1); }}>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
            {service.rate !== null && <><label htmlFor="service-units">{plural(service.billing)}</label><div className="estimate-stepper"><button type="button" onClick={() => setUnits((v) => Math.max(1, v - 1))} disabled={units <= 1} aria-label="Decrease quantity">−</button><input id="service-units" type="number" min={1} max={100} value={units} onChange={(e) => setUnits(Math.max(1, Math.min(100, Math.floor(Number(e.target.value) || 1))))} /><button type="button" onClick={() => setUnits((v) => Math.min(100, v + 1))} disabled={units >= 100} aria-label="Increase quantity">+</button></div></>}
            {isCall && <><label htmlFor="preferred-time">Preferred time and time zone (optional)</label><input id="preferred-time" value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} placeholder="e.g. Friday, 3 PM PKT" maxLength={120} /></>}
            <label htmlFor="service-notes">What do you need?</label><textarea id="service-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Describe your goal, deadline, and any relevant details." maxLength={1500} />
          </div>
          <div className="estimate-summary">
            <p className="service-category">{isCall ? "Consultation estimate" : "Estimated starting cost"}</p>
            <p className="estimate-total" aria-live="polite">{total === null ? "Custom quote" : `$${total.toLocaleString("en-US")}`} {total !== null && <small>USD</small>}</p>
            <p className="text-fg-soft">{isCall ? `${units * 10} minutes · preferred time is a request, not a confirmed booking.` : "Final scope, rate and delivery dates are confirmed together before work begins."}</p>
            {service.billing === "project" && total !== null && <div className="milestone-list"><h4>Illustrative milestone plan</h4>{MILESTONES.map((m) => <div key={m.name}><div><span>{m.name}</span><strong>${total * m.percent / 100}</strong></div><div className="milestone-track"><span style={{width: `${m.percent}%`}} /></div></div>)}</div>}
            {service.billing === "project" && total === null && <div className="milestone-list"><h4>Example delivery phases</h4>{MILESTONES.map((m) => <div key={m.name}><div><span>{m.name}</span><strong>{m.percent}%</strong></div><div className="milestone-track"><span style={{width: `${m.percent}%`}} /></div></div>)}</div>}
            <a className="btn btn-primary" href={whatsappLink(request)} target="_blank" rel="noreferrer"><MessageCircle size={19} aria-hidden /> {isCall ? "Request a consultation" : "Send quote request"}</a>
            <p className="text-sm text-muted">No payment is collected on this site. You will review and send the message in WhatsApp.</p>
          </div>
        </div>
        <p className="mt-6 max-w-[100ch] text-sm text-muted">All rates are in USD, starting estimates unless marked fixed. {APPROVAL_NOTE}</p>
      </div>
    </section>
  );
}
