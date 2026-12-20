"use client";
import {useState} from "react";
const defaults=[800,6,1.875,24,.10,240,4000];
const usd=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2});
export default function AutomationCalculator(){
 const [inputs,setInputs]=useState(defaults.map(String));
 const [count,before,after,rate,variable,fixed,build]=inputs.map(Number);
 const hours=count*(before-after)/60;
 const margin=(before-after)/60*rate-variable;
 const benefit=margin*count-fixed;
 const ok=inputs.every(v=>v!==""&&Number(v)>=0&&Number(v)<1e9)&&Number.isInteger(count);
 return <section className="my-10 rounded-2xl border border-line-strong bg-surface p-6" aria-label="Automation calculator">
  <h2 className="text-2xl font-semibold">Try your own numbers</h2>
  <p className="my-4 text-fg-soft">Use an average review time across all cases, including exceptions. Amounts are in US dollars.</p>
  <div className="grid gap-3 sm:grid-cols-2">
   {["Items per month","Manual minutes per item","Review minutes per item","Hourly labour cost","Processing cost per item","Monthly fixed costs","One-time build cost"].map((label,i)=><label className="text-sm text-fg-soft" key={label}>{label}<input type="number" value={inputs[i]} min="0" step={i?"any":"1"} onChange={e=>setInputs(inputs.map((v,k)=>i===k?e.target.value:v))} className="mt-1 block w-full rounded-lg border border-line-strong bg-bg px-3 py-2 text-base text-fg"/></label>)}
   <button className="btn btn-quiet self-end" onClick={()=>setInputs(defaults.map(String))}>Restore example</button>
  </div>
  <output className="mt-6 block border-t border-line pt-5" aria-live="polite">{ok?<><strong className="block text-2xl text-accent">{usd.format(benefit)} monthly net capacity value</strong><span>{hours.toFixed(1)} hours recovered per month. {margin>0?"Operating break-even at "+Math.ceil(fixed/margin)+" items per month.":"No operating break-even at these rates."} {benefit>0?"Estimated payback in "+(build/benefit).toFixed(1)+" months.":"No positive monthly return."}</span></>:"Enter non-negative numbers and a whole item count."}</output>
 </section>
}
