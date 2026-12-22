This is a [Next.js](https://nextjs.org/) project bootstrapped with `create-next-app`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

## Deployment

### Production (Coolify)

The production site is hosted on our Coolify server at [https://apptiva.ch](https://apptiva.ch).

On every push to the `master` branch, the repository webhook triggers Coolify to build the webpage from source on the server and deploy it. GitHub Actions does not build or publish a Docker image.

Coolify uses the build command in [`railpack.json`](railpack.json), which runs [`script/railpack-build.sh`](script/railpack-build.sh). The script runs `pnpm build`, then `pnpm sanity:deploy` only when `SANITY_DEPLOY_ENABLED=true`. The app starts with `pnpm start`, using Next.js standalone output. Keep Coolify's custom build command unset so the repository configuration applies. Configure the required build-time and runtime environment variables in Coolify, including `NEXT_PUBLIC_*` values needed during the build.

Set these build-time values separately in Coolify's production and preview
environment variable groups:

| Variable | Production | Preview |
| --- | --- | --- |
| `SANITY_DEPLOY_ENABLED` | `true` | `false` |
| `SANITY_AUTH_TOKEN` | Dedicated Sanity deploy token | Not available |

Coolify can copy new production variables into the preview group. Check both
groups when adding credentials. The deploy token must not be available during
preview builds or at runtime. Preview builds skip Studio registration so PR
schemas do not overwrite the production registration.

## Sanity Content Agent

Open [Sanity Dashboard](https://www.sanity.io/welcome), select the project's
organization, and open the [Content Agent](https://www.sanity.io/docs/content-agent/introduction)
panel. It uses your existing Sanity permissions. Review proposed edits before
confirming them as drafts or adding them to a content release. Publishing is a
separate human action. Messages and tool executions consume AI Credits, so test
bulk changes on a small batch first.

Writing instructions live in **Dashboard > Account settings > Content Agent**
for personal chats, or **Sanity Manage > Organization > Settings > Content Agent**
for organization-wide guidance. The agent cannot read this repository's local
instruction files. Instructions do not replace review or enforce permissions.

### Maintenance

- Keep `pnpm sanity:deploy` in the production deployment pipeline. It refreshes
  the registered schema and manifest for `https://apptiva.ch/studio` so the agent
  understands schema changes. It does not modify content documents.
- Registration requires `SANITY_DEPLOY_ENABLED=true` and the build-time secret
  `SANITY_AUTH_TOKEN` in Coolify's production environment, using a dedicated Sanity
  deploy token. Keep it out of Git and preview deployments.
  Local development and test builds do not need it.
- `next-sanity`'s `NextStudio` component supplies the Dashboard bridge script.
  Do not add a duplicate script to the app layout.
- Keep the Studio reachable and embeddable by Dashboard. `X-Frame-Options: DENY`
  or `SAMEORIGIN` blocks embedding; any `frame-ancestors` policy must allow
  `https://*.sanity.io`. See [Dashboard configuration](https://www.sanity.io/docs/dashboard/dashboard-configure).

## Contact form spam check

Contact form submissions are checked server-side by Jev through the official
[TypeSafe AI API](https://docs.typesafe.ai/api/system-one). The implementation is
in [`src/domain/spam-check.ts`](src/domain/spam-check.ts).

Create an API key through [TypeSafe AI](https://typesafe.ai) and add it to
`.env.local` for local development:

```dotenv
TYPESAFE_API_KEY=your_typesafe_api_key
```

Set the same variable in Coolify for production and in any preview environment where
spam checking should be enabled, then redeploy. Keep the key server-side; never
prefix it with `NEXT_PUBLIC_` or commit it. The old `JEV_API_KEY` variable is no
longer used. Use the official provider, not the unrelated `jevtypesafeai.com` proxy.

The check calls `https://api.typesafe.ai/v1/systemone` with model `jev-latest`
and asks for two probabilities: random or gibberish text, and bot or spam activity.
If either score is at least `SPAM_THRESHOLD` (currently `0.8`), the submission is
treated as spam. The request times out after three seconds.

- The honeypot runs first and rejects submissions that fill the hidden address field.
- AI-detected spam is forwarded only to `spam@apptiva.ch`, with a `[SPAM?]` subject
  prefix. The form shows success, but no confirmation is sent to the submitted address.
- The check fails open on a missing API key, timeout, network error, or unsuccessful
  API response. Normal email delivery continues without AI screening.

Non-empty contact fields, including names, email addresses and messages, are sent
to TypeSafe AI for classification. Keep the
[privacy notice](src/app/(website)/(mdx-pages)/datenschutzerklaerung/content.mdx)
up to date when changing the provider or the data sent.

Run the unit tests without a live API key:

```bash
pnpm exec vitest run src/domain/__tests__/spam-check.test.ts src/components/server-actions/__tests__/submit-contact-form.test.ts
```

The form E2E suite also mocks TypeSafe requests, so it does not send contact data
to the live API.

## Automated form E2E tests

The Playwright suite covers the contact, forum, chatbot demo, free chatbot trial,
footer newsletter, and chat launcher forms in desktop and mobile Chromium.

```bash
pnpm exec playwright install chromium # Once per machine
pnpm test:e2e                         # Run all browser tests
pnpm test:e2e --project=chromium       # Desktop only
pnpm test:e2e:ui                      # Interactive runner
pnpm test:e2e:report                  # Open the last HTML report
pnpm test:e2e:typecheck               # Type-check the test suite
```

On NixOS, use the system Chromium instead of Playwright's downloaded binary:

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH="$(command -v chromium)" pnpm test:e2e
```

Tests start their own Next.js development server on port 3100 and mock services
on port 3101. Leave both ports free. The test server uses `.next-e2e` as its output
directory so it can run alongside your regular development server.
No `.env` files or live API keys are needed.

This branch pins Tailwind CSS to 3.4.19 to match the existing PostCSS plugin,
`@tailwind` directives, and TypeScript theme configuration. Browser tests do not
depend on the separate Tailwind 4 migration.

Zod overrides stay within their major versions. GROQD 0.15 uses Zod 3, while
the application and form validation use Zod 4. Forcing GROQD onto Zod 4 breaks
its inferred query types and the production type-check.

The browser exercises the real pages and server actions. The Resend SDK sends
HTTP requests directly to the local catcher through `RESEND_BASE_URL`. Both E2E
tests and the manual CLI use `script/lib/resend-catcher.mjs`. MSW intercepts
Mailchimp, the spam classifier, and Plausible. Sanity returns a fixed chatbot
page containing the trial signup module. Other external server
requests fail closed, and the browser blocks third-party scripts and requests.
The suite never sends real email, subscribes real members, or records production
analytics. Keep these mocks enabled when adding tests.

Coverage includes required fields, invalid email addresses, optional fields,
success messages, both rendered email copies and recipient routing, correction
and resubmission, honeypots, AI spam handling, pending states, provider errors,
and retries. Chat launcher tests use a stub widget to check message forwarding,
empty messages, and an unavailable widget without contacting the live chat service.
`e2e/support/mock-services.mjs` controls service responses and captures
outgoing payloads. Each test attaches these payloads to its report. Failures also
save a screenshot and browser trace.

The E2E mock server hosts the shared Resend catcher on port 3101 alongside the
other mocks. `GET /calls` includes its captured HTTP requests, `POST /reset`
clears captures and response settings, and `POST /options` accepts `resendError`
and `delayMs` for failure and pending-state tests. E2E runs keep captures in
memory and never write to the tracked `captured/` directory.

Run the catcher's HTTP, SDK, and CLI tests separately with `pnpm test:resend-catcher`.

[The E2E workflow](.github/workflows/e2e.yml) runs on pull requests and pushes to
`master` without repository secrets. Unit tests remain separate under `pnpm test`.

## Email Testing (React-Email v6 + Resend)

### Run Tests

```bash
pnpm test              # Run all tests (57 tests)
pnpm test:watch        # Watch mode
pnpm email:dev         # Preview emails (localhost:3001)
```

### Manual Testing

Test the contact forms with production Resend API:

1. **Main contact** → `info@apptiva.ch`
2. **Chatbot demo** (`/angebot/chatbots/demo-vereinbaren`) → `klar@apptiva.ch`

**Verify**: Sender copy + internal copy both arrive, check [Resend dashboard](https://resend.com/emails)

### Local Request Capture (Resend)

To inspect the exact request payload sent to Resend (without actually sending), run the local catcher:

```bash
pnpm resend:catch
```

This starts a loopback-only server on `http://127.0.0.1:3999` that accepts `POST /emails` and `POST /emails/batch`, logs email details with authorization headers redacted, and writes the captured data to `captured/{kind}/`:

- **`captured/{kind}/request.json`** — full request snapshot (auth token redacted)
- **`captured/{kind}/email-{N}.html`** — rendered HTML of each email in the batch

The `{kind}` is inferred from the recipient email address (`klar@apptiva.ch` → `klar`, `info@apptiva.ch` → `apptiva`). Both string and array recipients are supported.

These files are tracked in git — when the email templates change, `git diff` on `captured/klar/email-1.html` shows exactly what changed.

The catcher returns Resend-compatible single-email and batch success responses so the server action completes normally. No real emails are sent. Set `RESEND_CATCHER_PORT` or `RESEND_CAPTURE_DIR` to override the CLI's port or capture directory. File output and logging are optional in the shared implementation; only the manual CLI enables them by default.

To enable, `RESEND_BASE_URL=http://localhost:3999` is already set in `.env.local` (gitignored). Comment it out to send real emails again.

## Google Reviews Module

The Google Reviews module fetches review data server-side from the Google Places API.

Required environment variables:

- `GOOGLE_REVIEWS_API_KEY`
- `GOOGLE_REVIEWS_PLACE_ID`

If either value is missing or the request fails, the module renders nothing.
