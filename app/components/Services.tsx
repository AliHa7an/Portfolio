"use client";

import { useEffect, useState } from "react";
import { Bot, CalendarDays, Check, ChevronRight, Code, Mail, MessageCircle, Minus, Plus, Smartphone, Store } from "lucide-react";
import { whatsappLink } from "../story/content";
import { APPROVAL_NOTE, CATEGORIES, MILESTONES, SERVICES, rateLabel, type Category, type Service } from "../story/services";

const icons = { Development: Code, "AI & automation": Bot, "E-commerce": Store, "App publishing": Smartphone, Consulting: CalendarDays };
const categories = CATEGORIES.filter((c): c is Category => c !== "All");
const unitNames: Record<Service["billing"], string> = {
  "10 minutes": "10-minute block", hour: "hour", listing: "listing", task: "task", project: "project",
};

function shortRate(service: Service) {
  if (service.rate === null) return "Custom quote";
  const unit = service.billing === "hour" ? "hr" : service.billing === "10 minutes" ? "10 min" : service.billing;
  return rateLabel(service) + " / " + unit;
}

export default function Services() {
  const [selected, setSelected] = useState("webapp");
  const [units, setUnits] = useState(1);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [preferredTime, setPreferredTime] = useState("");
  const service = SERVICES.find(item => item.id === selected) ?? SERVICES[0];
  const notes = drafts[service.id] || "";
  const isCall = service.id === "consultation";
  const total = service.rate === null ? null : service.rate * units;
  const quantity = isCall ? (units * 10) + " minutes" : units + " " + unitNames[service.billing] + (units > 1 ? "s" : "");

  function pick(id: string) {
    if (!SERVICES.some(item => item.id === id)) return;
    setSelected(id);
    setUnits(1);
  }

  useEffect(() => {
    const choose = (event: Event) => pick((event as CustomEvent<string>).detail);
    window.addEventListener("plan", choose);
    const fromWalk = new URLSearchParams(location.search).get("plan");
    if (fromWalk) pick(fromWalk);
    try {
      const draft = sessionStorage.getItem("walkPlan");
      sessionStorage.removeItem("walkPlan");
      if (draft && location.hash === "#estimate") pick(draft);
    } catch {}
    return () => window.removeEventListener("plan", choose);
  }, []);

  const request = [
    `Hi Ali, I'd like to enquire about ${service.title}.`,
    total === null ? "Please send me a custom quote." : `Quantity: ${quantity}. Estimated budget: $${total} USD.`,
    isCall && preferredTime ? `Preferred time (please confirm availability): ${preferredTime}` : "",
    notes.trim() ? `Requirements: ${notes.trim()}` : "",
    "Please confirm scope, price, timing and next steps.",
  ].filter(Boolean).join("\n");

  function prepareEmail() {
    window.dispatchEvent(new CustomEvent("briefReady", {
      detail: {interest: service.title, details: request},
    }));
  }

  return (
    <section id="services" className="section pricing-studio">
      <div className="container-x" id="estimate">
        <header className="pricing-head">
          <h2 className="display">Services &amp; pricing</h2>
          <button className="btn btn-quiet" onClick={() => pick("consultation")}>
            <CalendarDays size={17} /> Book a $5 call
          </button>
        </header>
        <div className="pricing-tabs" role="group" aria-label="Service categories">
          {categories.map(category => {
            const Icon = icons[category];
            const first = SERVICES.find(item => item.category === category)!;
            return <button key={category} aria-pressed={service.category === category}
              onClick={() => pick(first.id)}><Icon size={18} />{category}</button>;
          })}
        </div>
        <select id="service-select" aria-label="Choose a service" value={selected}
          onChange={event => pick(event.target.value)}>
          {categories.map(category => <optgroup key={category} label={category}>
            {SERVICES.filter(item => item.category === category).map(item =>
              <option key={item.id} value={item.id}>{item.title}</option>)}
          </optgroup>)}
        </select>
        <div className="pricing-workspace">
          <div className="pricing-menu" role="group" aria-label={service.category + " services"}>
            {SERVICES.filter(item => item.category === service.category).map(item =>
              <button key={item.id} aria-pressed={selected === item.id} onClick={() => pick(item.id)}>
                <span>{item.title}<small>{shortRate(item)}</small></span><ChevronRight size={18} />
              </button>)}
          </div>
          <article className="pricing-detail" key={selected} aria-label="Service estimate">
            <div className="pricing-body">
              <h3>{service.title}</h3>
              <p>{service.summary}</p>
              <ul>{service.included.map(item => <li key={item}><Check size={15} />{item}</li>)}</ul>
            </div>
            <div className="pricing-quote">
              <div aria-live="polite">
                <strong>{total === null ? "Custom quote" : (service.fixed ? "" : "From ") + "$" + total.toLocaleString("en-US")}</strong>
                {total !== null && <small>USD · {quantity}</small>}
              </div>
              {total !== null && <div className="pricing-steps">
                <button onClick={() => setUnits(units - 1)} disabled={units === 1} aria-label="Decrease quantity"><Minus size={15}/></button>
                <input aria-label={unitNames[service.billing] + " quantity"} type="number" min={1} max={100}
                  value={units} onFocus={event => event.target.select()}
                  onChange={event => setUnits(Math.max(1, Math.min(100, Math.floor(Number(event.target.value) || 1))))} />
                <button onClick={() => setUnits(units + 1)} disabled={units === 100} aria-label="Increase quantity"><Plus size={15}/></button>
              </div>}
            </div>
            {isCall && <input className="pricing-time" aria-label="Preferred time and time zone"
              value={preferredTime} onChange={event => setPreferredTime(event.target.value)}
              placeholder="Preferred time and time zone (optional)" maxLength={120} />}
            <details className="pricing-options">
              <summary>{service.billing === "project" ? "Milestones & project notes" : "Add a note"}</summary>
              {service.billing === "project" && <div className="pricing-phases">
                {MILESTONES.map(m => <div key={m.name}>{m.name}<b>{total === null ? m.percent + "%" : "$" + total * m.percent / 100}</b></div>)}
              </div>}
              <textarea aria-label="Project notes" rows={2} value={notes} maxLength={1060}
                placeholder="Tell me about your goals or deadline"
                onChange={event => setDrafts({...drafts, [selected]: event.target.value})} />
            </details>
            <div className="pricing-actions">
              <a className="btn btn-primary" href={whatsappLink(request)} target="_blank" rel="noreferrer">
                <MessageCircle size={18}/> {isCall ? "Request a call" : "WhatsApp"}
              </a>
              <a className="btn btn-quiet" href="#contact" onClick={prepareEmail}><Mail size={17}/> Email Ali</a>
            </div>
            <p className="pricing-fine">{isCall ? "I’ll confirm your time by message. No payment is taken here." :
              service.category === "App publishing" || service.id === "daraz" || service.id === "etsy-shop" ?
              APPROVAL_NOTE : "I’ll confirm the scope, timeline and price before work begins."}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
