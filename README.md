# LinkTrack by McOwino

## Included in this source package
- Public responsive landing page and SEO/social metadata
- Registration/login with bcrypt password hashing and JWT authentication
- URL creation, custom aliases, listing, deletion and redirects
- Basic click recording and analytics summary endpoint
- IntaSend hosted checkout for subscription plans
- Webhook processing with reference, amount, currency and duplicate-payment checks
- Google Apps Script database API and Google Sheets setup
- Developer API endpoint using hashed API keys (key issuance UI is not included yet)
- Admin user-list endpoint scaffold

## 1. Google Sheets / Apps Script
1. Create a Google Sheet called `LinkTrack Database`.
2. Extensions → Apps Script. Paste `apps-script/Code.gs`.
3. In Project Settings → Script Properties add `LT_SECRET` with a long random secret.
4. Run `setup()` once and authorize it.
5. Deploy → New deployment → Web app. Execute as **Me**; access **Anyone**.
6. Copy the `/exec` URL.

## 2. Vercel deployment
1. Upload this folder to a GitHub repository.
2. Import the repository into Vercel.
3. Add environment variables from `.env.example`.
4. `APPS_SCRIPT_SECRET` must exactly match Apps Script `LT_SECRET`.
5. Set `APP_URL` to the deployed HTTPS origin and use a random `JWT_SECRET`.
6. Deploy. After changing environment variables, redeploy.

## 3. IntaSend setup
1. Configure an IntaSend account and obtain its Secret Key.
2. Put the Secret Key in Vercel only as `INTASEND_SECRET_KEY`.
3. Set the webhook URL to `https://YOUR_DOMAIN/api/billing/webhook`.
4. Configure the webhook challenge and set the same value as `INTASEND_WEBHOOK_CHALLENGE`.
5. Test with sandbox payments before enabling live credentials.
6. Confirm the exact webhook payload and checkout request fields against your IntaSend account/API version before production.

## 4. Routes
- `/` landing page
- `/register.html`, `/login.html`, `/dashboard.html`
- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/me`
- `GET/POST /api/links`
- `PATCH/DELETE /api/links/:id`
- `/r/:slug` redirect
- `GET /api/analytics/summary`
- `POST /api/billing/checkout`
- `POST /api/billing/webhook`
- `POST /api/developer/links` (requires a provisioned hashed API key)
- `GET /api/admin/users` (requires an admin role)

## 5. Admin account
The initial registration endpoint assigns `user` role. Promote your own account to `admin` by editing the `role` cell for your user in the Users sheet. Do this only for a trusted owner account.

## 6. Developer API key provisioning
The developer API checks SHA-256 hashes in the `ApiKeys` sheet. Generate a high-entropy random key outside the browser, compute its SHA-256 hex digest, insert the digest in `keyHash`, and set `status=active` and the correct `userId`. Deliver the plaintext key to its owner once only. A self-service key management page, rotation and quotas remain to be added before publicly offering the API.

## Production hardening required
This is a deployable MVP foundation, not an audited enterprise release. Before public/live use, add email verification, password reset, login throttling, CAPTCHA, per-user and per-IP rate limiting, URL malware/reputation screening, abuse reporting, privacy/terms pages, domain ownership verification, custom-domain provisioning, API key issuance/revocation/quotas, robust cryptographic webhook signature validation according to current IntaSend documentation, and monitoring. The webhook challenge comparison included here is an additional gate, not a substitute for provider signature verification. The Apps Script click log and Sheets database have quotas; high-volume redirect analytics should move to a dedicated database/edge store.

Custom customer domains require each domain to be added to your Vercel project and verified with DNS. This starter does not automatically provision customer domains; do not route a domain until its ownership has been verified.

QR generation, full UTM campaign builder, teams/workspaces, password-protected links and full geographic/device analytics are planned extension modules, not yet implemented in this starter.
