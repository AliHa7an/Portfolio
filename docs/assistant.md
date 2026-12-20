# Assistant configuration

## Local search

With no AI key, /api/chat uses a local semantic model to retrieve related work and combine it with catalogue answers and a guided brief. This is retrieval with controlled replies. It cannot generate unrestricted prose. The weights stay on the Node server. The deployment must include semantic/ in the project root.

The quantized weights in semantic/ derive from [minishlab/potion-base-8M](https://huggingface.co/minishlab/potion-base-8M) under the MIT license included there. To rebuild, download model.safetensors and tokenizer.json from revision bf8b056651a2c21b8d2565580b8569da283cab23 and run `python scripts/quantize.py /path/to/snapshot` with NumPy installed. No regeneration is needed for normal builds.

## Generative replies

In Hostinger, set GROQ_API_KEY to a private server key from [Groq Console](https://console.groq.com/keys). Use an organization on the free plan if you want to avoid paid inference. Check the [model limits](https://console.groq.com/docs/rate-limits) in your account. The default GROQ_MODEL is openai/gpt-oss-20b. Use a model supporting JSON object output. Never expose a key to the browser. Redeploy after setting variables.

On /contact try “I need a bot to answer booking questions at a dental clinic. What should we build first?” The status reads AI assistant after a generated response, Portfolio AI for semantic responses, Studio guide for catalogue replies and Offline guide if the API is unavailable. If Groq times out or rejects a request the server can still answer locally.

The assistant can suggest a smaller scope, discuss budget at the published rates and prepare a request. Ali confirms any booking, delivery date, discount, final price or contract. The website only prepares a draft. The visitor must send it. The server sends questions, context and up to four recent exchanges to Groq when enabled. Configure edge limits on /api/chat in addition to the process-level throttles. Ensure the reverse proxy sets trusted client IP headers.

## Inbound WhatsApp

Clicking a wa.me link opens a draft. Automated replies require the WhatsApp Business Cloud API and an approved business number. The webhook is off by default.

1. Configure WA_VERIFY_TOKEN, WA_APP_SECRET, WA_PHONE_NUMBER_ID, WA_ACCESS_TOKEN and WA_GRAPH_VERSION (a currently supported Meta version in vNN.N format) as host secrets. Use a test number first.
2. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN for session state and duplicate suppression. Configure RESEND_API_KEY and CONTACT_FROM_EMAIL on a verified sender domain for handoffs. CONTACT_TO_EMAIL overrides the portfolio inbox.
3. In the Meta app, set the callback to https://alihexan.com/api/whatsapp, use the matching verification token and subscribe to messages. Enable WA_ENABLED=true for the test number. For generated replies also set WA_USE_GROQ=true and GROQ_API_KEY after reviewing provider data handling. Otherwise WhatsApp uses local retrieval.
4. Test an inbound conversation, editing a brief, SEND, HUMAN, STOP and MENU before switching to production. HUMAN and confirmed brief handoffs email Ali. STOP pauses automated responses until restart or session expiry. Sessions expire after 24 hours of inactivity. Monitor failures and the business inbox. Set WA_ENABLED=false and unsubscribe the webhook to stop the automation.
5. Review [Meta pricing](https://business.whatsapp.com/products/platform-pricing) and the provider plans. Hosting, messaging, storage and email can incur charges. Only respond to inbound enquiries.
