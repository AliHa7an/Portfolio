# Portfolio redesign review

## Current site audit

Public desktop homepage and the live /world route were inspected. The portfolio has unusual strengths: a bespoke animated avatar, a 3D gallery, a comprehensive career record, eleven projects, voice narration, and direct WhatsApp links. Keep those assets, public URLs, and existing legal pages.

- The previous beige, emerald and bronze museum presentation made the site distinctive but did not strongly communicate modern software, AI, mobile and digital commerce. The redesign defaults to midnight navy with mint and violet accents, with a cooler light mode.
- The homepage was primarily CV-first: the services section appeared after the skills and offered only three packages. Move service discovery and selected work immediately after the hero. Present focused task, hourly, and fixed-project options with scope and price visible.
- In the test browser, WebGL was unavailable and /world rendered a blank canvas; the service navigation did not advance. An alternative tour must be fully navigable and useful without WebGL and with reduced-motion preferences.
- The original WhatsApp links were useful, but had no structured inquiry, service selection, budget planner, or preferred consultation time. The new planner and form prepare a client-reviewed WhatsApp message or email draft.
- Pricing and platform approval need clear boundaries. Retain the existing $5 per ten-minute consultation and $120 scoped standard website/store price. All new rates are proposals, starting estimates unless explicitly marked fixed. Store, account and app approvals are at the platform's discretion, not guaranteed.

## Route / scene inventory

| Route | Purpose | Experience | Fallback |
| --- | --- | --- | --- |
| / | Discover, trust, and hire Ali | Existing avatar film and pointer depth, service cards, calculator, project orb and contact | Static image, readable content and standard controls |
| /world | Walk through Ali's professional studio | Nine camera stops: welcome, skills, AI agents, automation, interactive web, services, experience, work, contact. Six service exhibits and explicit previous/next and scene selection | Interactive HTML tour with service catalogue, demonstration steps, all skills, history, projects and contact |
| /details | Legacy details route | Retained existing behavior | Existing content |
| /fbprivacypolicy | Policy | Retained | Semantic HTML |
| /fbdatadeletion | Data deletion | Retained | Semantic HTML |

## Commercial assumptions to review before deployment

- Illustrative milestone allocation: 20% discovery, 40% implementation, 30% testing and revisions, 10% handover. A quote can use other terms.
- Proposed new rates include $25/hour development and automation, $300 starting mobile app build, $350 starting interactive 3D site, $5/listing, $30 Daraz onboarding, $50 Google Play assistance, and $100 Apple submission help. The AI agent package requires a custom quote.
- Marketplace submissions require the client to own or have authorization to use their account, product and materials; final review is by the platform.
- Preferred consultation time is a request; no calendar access, live availability, payment checkout, or backend message submission is included.
- Preserve existing public project descriptions, private/NDA flags, résumé, and contact links. No new portfolio claims or client testimonials have been fabricated.

## Validation and deployment

- Run `npm ci`, `npm run build`, and targeted ESLint on changed React/TypeScript files.
- Before merging, inspect the preview on desktop and mobile with WebGL enabled and disabled. Check scene selection, light and dark themes, keyboard navigation, service filtering, quantity controls, milestone math, and WhatsApp/email draft generation (do not send test messages).
- Confirm proposed new prices and any package limits. Review the avatar film against the new visual direction; it uses the existing recorded assets, while the real-time 3D room is recolored.
- The change should be reviewed in a separate branch before merging to production.
