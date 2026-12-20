# Contact form email delivery

The default contact method posts the enquiry to the same-origin Next.js server route, `/api/contact`. It submits a plain-text email to Resend, with the visitor's verified-format address as Reply-To. It only confirms acceptance after receiving a valid provider success response. Accepted delivery is not a guarantee of inbox placement.

## Required deployment setup

1. Create or use your Resend account at https://resend.com/.
2. Add and verify a sending domain you control (e.g. a dedicated subdomain of alihexan.com); follow Resend's DNS verification instructions, including DKIM and SPF. Configure DMARC according to your email/domain setup. Use an address on that verified domain as the sender.
3. Store these environment variables on your Next.js hosting service (or in a local, ignored `.env.local` when developing):

   ```dotenv
   RESEND_API_KEY=replace_with_your_private_sending_key
   CONTACT_FROM_EMAIL=portfolio@your-verified-domain.example
   CONTACT_TO_EMAIL=alihexan@gmail.com
   CONTACT_ALLOWED_ORIGINS=https://alihexan.com,https://www.alihexan.com
   ```

   Never use a real API key in a committed file or a `NEXT_PUBLIC_*` variable. The `CONTACT_FROM_EMAIL` must be an email address only (the route adds a fixed display name). Recipient defaults to the existing public mailbox `alihexan@gmail.com`. Confirm this is the correct inbox before deploying. The allowed-origin list helps when a reverse proxy changes the server's internal request URL; origins must include the scheme without trailing slash.

4. Deploy using the Next.js server runtime (e.g. the standard Next.js deployment with `next build` and `next start`). A static-only export cannot send email directly. The offline file preview does not attempt to deliver email; the visitor can instead choose Email draft or WhatsApp draft.
5. Once the sender and credentials are configured, submit a legitimate test enquiry from the deployed page and confirm that the recipient inbox receives it with the intended Reply-To. Review Resend's delivery events for errors. The portfolio does not send automatic replies or solicit passwords, payment details, or secrets. 

## Abuse protection

The route limits JSON size, validates fields and service/budget values server-side, rejects cross-site browser requests, uses a hidden spam honeypot, bounds provider timeouts, and uses a fixed recipient and sender. It applies limits per IP, per sender email and globally, and deduplicates identical messages in the same minute using Resend's idempotency key. Invalid requests and missing configuration receive honest, non-success responses.

The local fallback limiter is per-process, so it does not offer deployment-wide protection across multiple processes/serverless instances; IP-header values are reliable only if controlled by a trusted hosting proxy. Configure platform-level request rate limiting (including invalid requests) and ensure the edge proxy overwrites public forwarding headers. For shared limits across instances, provision Upstash Redis and set the optional **server-only** environment variables:

```dotenv
UPSTASH_REDIS_REST_URL=https://your-database.upstash.io
UPSTASH_REDIS_REST_TOKEN=replace_with_your_private_redis_token
```

The optional Redis implementation atomically checks and increments fixed-window counters and fails closed if Redis is unavailable. Defaults are 4 validated attempts/IP per 10-minute window, 3/email per hour, and 60 globally per hour; these are not exact sliding-window rate limits. Origin checks and honeypots alone are not strong bot protection. Consider adding a privacy-preserving CAPTCHA/Turnstile challenge and alerting on provider quota or abuse before promoting the site heavily.

No real provider credentials have been read or supplied, and no live email has been sent as part of building this integration. The endpoint is ready for configuration and testing; verify domain ownership and provider delivery before relying on it.
