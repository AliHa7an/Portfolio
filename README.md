# Ali Hassan Digital Studio

Next.js portfolio for alihexan.com. Use Node 22 or 24. Run `npm ci`, `npm run build` and `npm start` from the project root. Select the Node.js application type and GitHub branch main in Hostinger. A static export cannot run the chat, email or WhatsApp routes.

## Assistant

The server runs a local English semantic search model against the services, projects and employment history. It handles pricing and brief collection with catalogue logic. Optional generative replies use a Groq API key. See [assistant configuration](docs/assistant.md) and [email configuration](docs/contact-email.md). Keep provider credentials in private host variables.

## Interaction and media

The homepage, seven tour stops and nine skill panels use local Kokoro audio. No speech provider is called during a visit. The guide uses four photographic angles and timed gestures. Facial animation is approximate. The source portraits are excluded. Illustrations and the 3D displays show example data. Hover over the laptop on /about, project cards or blog covers to inspect the displays. The site keeps the still image for reduced motion and offers a perspective fallback if WebGL is unavailable.

## Verification

Run these from the project root after the production build. Provider tests use mocks.

```sh
node scripts/test-advisor.cjs
node scripts/test-assistant.cjs
node scripts/test-contact.cjs
node scripts/test-journal.cjs
node scripts/test-exhibits.cjs
node scripts/verify-voice.cjs
```
