<p align="center"><img src="docs/hero-v2.svg" alt="InvoiceFlow: draft, send and get paid" width="100%"></p>

# InvoiceFlow

**A multi-tenant B2B invoicing SaaS — clients, projects, and invoices with PDF delivery, email, and Stripe payments in one workspace.**

[![Next.js 14](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)](https://neon.tech)
[![Stripe](https://img.shields.io/badge/Stripe-Checkout%20%2B%20Webhooks-635BFF?logo=stripe&logoColor=white)](https://stripe.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![CI](https://github.com/Cleopatra-Jaza/invoice-saas/actions/workflows/ci.yml/badge.svg)](https://github.com/Cleopatra-Jaza/invoice-saas/actions/workflows/ci.yml)
[![Gemini](https://img.shields.io/badge/Gemini-Flash-8E75B2?logo=googlegemini&logoColor=white)](https://ai.google.dev)
[![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev)

**Live demo:** https://invoice-saas-one-lyart.vercel.app/

### Demo credentials

| Email | Password |
| --- | --- |
| `demo@invoiceflow.dev` | `Demo12345!` |

The demo workspace is **pre-seeded** and is a `PRO` organization, so it has no invoice limit. Sign in from `/login` using the **Try the demo** button (enabled when `NEXT_PUBLIC_DEMO_ENABLED=true`) or the credentials above.

---

<p align="center"><img src="docs/flow.svg" alt="Client to payment workflow" width="100%"></p>

<p align="center"><img src="docs/chart.svg" alt="Animated revenue chart, sample data" width="100%"></p>

## Screenshots

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/01-landing.png"><img src="docs/screenshots/01-landing.png" alt="InvoiceFlow landing page" width="420" /></a>
      <sub><b>Landing</b> — product overview with a direct path into the demo.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/02-dashboard.png"><img src="docs/screenshots/02-dashboard.png" alt="Dashboard with revenue KPIs and a six-month bar chart" width="420" /></a>
      <sub><b>Dashboard</b> — revenue, pending and overdue KPIs with a six-month revenue chart.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/03-invoices.png"><img src="docs/screenshots/03-invoices.png" alt="Invoice list with status badges and filters" width="420" /></a>
      <sub><b>Invoices</b> — status filtering, monthly FREE-plan usage, and quick links.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/04-invoice-detail.png"><img src="docs/screenshots/04-invoice-detail.png" alt="Invoice detail page with line items, VAT and totals" width="420" /></a>
      <sub><b>Invoice detail</b> — line items, VAT, totals, and status actions.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/05-public-invoice.png"><img src="docs/screenshots/05-public-invoice.png" alt="Public invoice page with a Stripe Pay now button" width="420" /></a>
      <sub><b>Public invoice</b> — tokenized client link with a Stripe Checkout “Pay now” button.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/06-billing.png"><img src="docs/screenshots/06-billing.png" alt="Billing page comparing FREE and PRO plans" width="420" /></a>
      <sub><b>Billing</b> — FREE vs. PRO plans, Stripe Checkout upgrade, and the billing portal.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/07-team.png"><img src="docs/screenshots/07-team.png" alt="Team page listing members and pending invitations" width="420" /></a>
      <sub><b>Team</b> — members, roles, and email invitations with revoke support.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/08-pdf.png"><img src="docs/screenshots/08-pdf.png" alt="Generated invoice PDF document" width="420" /></a>
      <sub><b>PDF invoice</b> — generated document, downloadable and attached to email.</sub>
    </td>
  </tr>
  <tr>
    <td width="100%" valign="top">
      <a href="docs/screenshots/07-Ctrl%20%2B%20K.png"><img src="docs/screenshots/07-Ctrl%20%2B%20K.png" alt="Command palette opened with Ctrl or Command K" width="420" /></a>
      <sub><b>Command palette</b> — press Ctrl/⌘ K to search clients, invoices, and pages.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/09-ai-copilot.png"><img src="docs/screenshots/09-ai-copilot.png" alt="InvoiceFlow AI copilot widget with workspace metrics" width="420" /></a>
      <sub><b>AI Copilot</b> — tenant-scoped Gemini assistant for revenue, overdue invoices, and reminder drafts.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/10-activity-log.png"><img src="docs/screenshots/10-activity-log.png" alt="Workspace activity audit log timeline" width="420" /></a>
      <sub><b>Activity log</b> — OWNER-only audit trail of invoice, client, and team actions.</sub>
    </td>
  </tr>
</table>

---

<details>
<summary><b>Features</b></summary>

## Features

**Multi-tenant workspaces**
- Organization-scoped routing via `/{orgSlug}` with an org switcher for users who belong to several workspaces.
- Every record (client, project, invoice, item, invitation) belongs to exactly one organization.

**Roles and access control**
- `OWNER` can do everything: billing, team management, and destructive actions.
- `MEMBER` can create and edit clients, projects, and invoices, and send invoice emails, but cannot delete records or access billing/team management. Enforcement happens in server actions, not just the UI.

**Team invitations**
- Owners invite teammates by email; invitations create `MEMBER`s only.
- Invites expire after 7 days, can be revoked, and are accepted through a public `/invite/{token}` page (create an account or sign in with the invited address).

**Invoicing**
- Clients and projects CRUD; invoices with line items, VAT, and GBP/USD/EUR support.
- Invoice lifecycle: `DRAFT → SENT → PAID`, with `OVERDUE` derived from due dates and synced on read.
- Server-computed subtotal, tax, and total — client-supplied amounts are never trusted.

**Delivery**
- PDF invoice generation with `@react-pdf/renderer`.
- Email delivery of the invoice PDF as an attachment via SMTP.
- Public invoice page with a unique token where clients can pay with Stripe Checkout; the webhook marks the invoice `PAID`.

**Billing**
- FREE vs. PRO subscription plans via Stripe Checkout and the Stripe Billing Portal.
- Webhook-driven plan sync (`Organization.plan`), idempotent event handling, and a 5 invoices/month limit on FREE.

**Dashboard**
- Per-organization KPIs (revenue, pending, overdue), a six-month revenue chart, and recent invoices.
- Currency-aware views that default to the organization’s most-used currency.

**AI Workspace Copilot & Quick Invoice Draft**
- Gemini-powered **Ask AI** widget scoped strictly to the tenant’s live metrics (revenue, pending, overdue, top clients), with off-topic guardrails and a graceful stats-based fallback when `GEMINI_API_KEY` is unset.
- Natural-language **Quick Invoice Draft** generator that extracts client, line items, currency, and VAT, validated with Zod before pre-filling the split-screen invoice builder.

**Automated overdue cron & reminders**
- Daily Vercel Cron job (`/api/cron/overdue-reminders`, secured with `CRON_SECRET`) transitions past-due `SENT` invoices to `OVERDUE` and emails each client a polite reminder with the tokenized public payment link.

**Workspace audit logs**
- Database-backed `AuditLog` trail per organization covering invoice, client, and team actions, surfaced on the OWNER-only `/activity` page.

**Testing**
- Vitest unit tests for invoice math and RBAC helpers, plus Playwright E2E smoke tests (`e2e/`) covering the landing page, demo login, dashboard, and command palette.

---

</details>

<details>
<summary><b>Tech stack</b></summary>

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router, Server Components, Server Actions) |
| Language | TypeScript |
| Database & ORM | PostgreSQL (Neon) with Prisma |
| Authentication | NextAuth (credentials provider, JWT sessions, bcrypt) |
| Payments | Stripe Checkout, Billing Portal, and signed webhooks |
| UI | Tailwind CSS, Recharts |
| PDF generation | `@react-pdf/renderer` (pdfkit) |
| Email | Nodemailer over SMTP |
| Validation | Zod |
| AI | Google Gemini via `@google/genai` (Copilot + Quick Draft) |
| Testing | Vitest (unit) + Playwright (E2E in `e2e/`) |
| Hosting | Vercel + Neon Postgres |
| Quality gates | GitHub Actions CI (`tsc --noEmit`, ESLint, Vitest, production `next build`) |

---

</details>

<details>
<summary><b>Architecture</b></summary>

## Architecture

### Multi-tenancy: shared database, shared schema

InvoiceFlow uses a **shared database with a shared schema**. Every tenant-scoped table carries an `organizationId` foreign key, and the tenant is selected by the `{orgSlug}` segment of the URL. There is no schema-per-tenant and no database-per-tenant.

**Why this model:**

- **Simplest to operate.** One connection string, one schema, one migration path. Adding a tenant is a row insert, not an infrastructure operation.
- **Cost-efficient.** It fits comfortably in Neon’s free tier, where provisioning a database per tenant would not.
- **Easy cross-tenant reporting.** Owner-level analytics and support queries are ordinary SQL rather than N parallel connections.
- **One deploy path.** Schema changes ship once and apply everywhere, instead of being replayed per tenant.

**The trade-off, stated plainly:** isolation is enforced by application code, not by the database. A single query missing an `organizationId` filter would leak data across tenants. That risk is mitigated by making the tenant id non-negotiable: it is always derived server-side from `requireOrg(orgSlug)`, which resolves the user’s `Membership` row for that slug, and it is never read from params, bodies, or query strings for data access. Row-level security in Postgres is the natural next step (see [Future improvements](#future-improvements)).

### Request flow

```mermaid
flowchart LR
    B[Browser] --> M[Next.js middleware]
    M --> R[Server Component / Server Action]
    R --> RO["requireOrg(orgSlug)"]
    RO --> P[Prisma]
    P --> PG[(PostgreSQL)]

    S[Stripe] --> W["Webhook /api/webhooks/stripe"]
    W --> O[(Organization.plan)]
```

1. Middleware gates authenticated routes; public routes (`/invoice/[token]`, `/invite/[token]`, `/api/*`) are excluded.
2. Server components and server actions call `requireOrg(orgSlug)`, which verifies the caller’s membership and returns `organizationId`, `organization`, and `role`.
3. Prisma queries are always scoped with that `organizationId`.
4. Stripe webhooks run outside the session entirely: they verify the signature and update `Organization.plan` (or an invoice) using ids taken from signed event metadata.

### Data model

```mermaid
erDiagram
    USER ||--o{ MEMBERSHIP : belongs_to
    ORGANIZATION ||--o{ MEMBERSHIP : has_members
    ORGANIZATION ||--o{ INVITATION : sends
    ORGANIZATION ||--o{ CLIENT : owns
    ORGANIZATION ||--o{ PROJECT : owns
    ORGANIZATION ||--o{ INVOICE : owns
    CLIENT ||--o{ PROJECT : groups
    CLIENT ||--o{ INVOICE : billed_to
    PROJECT ||--o{ INVOICE : groups
    INVOICE ||--|{ INVOICE_ITEM : contains
```

| Model | Purpose |
| --- | --- |
| `User` | Account identity and credentials. |
| `Organization` | Tenant boundary; holds plan and Stripe subscription fields. |
| `Membership` | Join table linking users to organizations with a `Role`. |
| `Invitation` | Pending team invite, scoped to an organization and an email. |
| `Client` / `Project` | Billable entities, both organization-scoped. |
| `Invoice` / `InvoiceItem` | Invoice header (status, currency, totals, public token) and its lines. |

---

</details>

<details>
<summary><b>Security and tenant isolation</b></summary>

## Security and tenant isolation

- **Membership-based tenant resolution.** `requireOrg(orgSlug)` looks up `Membership` for the current session user and the slug. No membership means `404`; no session means redirect to login.
- **Tenant id never comes from the client.** `organizationId` is taken from the resolved membership and used in every `where` clause. Route params and form bodies are used for record ids only, and always together with the tenant id.
- **Server-computed money.** Subtotal, tax, and total are recalculated on the server from validated line items; totals and prices in the request body are ignored.
- **Role checks on the server.** `requireOwner(orgSlug)` protects deletion, billing, and team-management actions. Hiding buttons is cosmetic only.
- **Webhook signature verification.** Every Stripe event is verified with the raw request body and the signing secret; invalid signatures get `400`.
- **Unguessable public links.** Public invoices use a unique `publicToken` rather than a sequential id, and are excluded from search indexing.
- **Drafts are never public.** Both the public invoice page and the public PDF endpoint return `404` for `DRAFT` invoices.
- **Idempotent payment handling.** Invoice payment webhooks update with `status in [SENT, OVERDUE]`, so replays cannot double-apply or resurrect a paid invoice.
- **Passwords and tokens.** Passwords are hashed with bcrypt (cost 12); secrets live in environment variables and are never committed.

---

</details>

<details>
<summary><b>Local setup</b></summary>

## Local setup

**Prerequisites:** Node.js 18+, npm, a PostgreSQL database (Neon or local), and optionally the Stripe CLI for webhook testing.

```bash
# 1. Clone
git clone https://github.com/Cleopatra-Jaza/invoice-saas.git
cd invoice-saas

# 2. Install dependencies (runs `prisma generate` via postinstall)
npm install

# 3. Configure environment
cp .env.example .env   # then fill in the values below

# 4. Apply the schema to your database
npx prisma migrate deploy

# 5. (Optional) Seed the demo workspace
npx tsx scripts/seed-demo.ts

# 6. Run the app
npm run dev
```

`npm install` respects `.npmrc` (`legacy-peer-deps=true`), which avoids a transitive peer-dependency conflict between the chart library and Next.

### Environment variables

Names and purpose only — never commit real values.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** connection string used by the app. |
| `DIRECT_URL` | Neon **direct** connection string used by Prisma for migrations. |
| `NEXTAUTH_SECRET` | Secret used to sign and encrypt NextAuth sessions. |
| `NEXTAUTH_URL` | Base URL of the app, used for auth callbacks. |
| `STRIPE_SECRET_KEY` | Stripe API secret key (test mode locally). |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for the webhook endpoint. |
| `STRIPE_PRO_PRICE_ID` | Stripe price id for the PRO subscription. |
| `SMTP_HOST` | SMTP server host for invoice and invite email. |
| `SMTP_PORT` | SMTP server port. |
| `SMTP_USER` | SMTP username. |
| `SMTP_PASS` | SMTP password. |
| `EMAIL_FROM` | From address used on outgoing mail. |
| `NEXT_PUBLIC_APP_URL` | Public base URL used in links and Stripe redirects. |
| `NEXT_PUBLIC_DEMO_ENABLED` | `true` shows the **Try the demo** button on `/login`. |
| `GEMINI_API_KEY` | Google AI Studio key for the AI Copilot and Quick Draft (optional; falls back to stats/regex when unset). |
| `CRON_SECRET` | Bearer token required by the `/api/cron/overdue-reminders` cron endpoint. |

### Stripe webhooks locally

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the printed signing secret into `STRIPE_WEBHOOK_SECRET` and restart the dev server if it changed. Use test card `4242 4242 4242 4242` to exercise checkout flows.

---

</details>

<details>
<summary><b>Deployment (Vercel + Neon)</b></summary>

## Deployment (Vercel + Neon)

1. **Database.** Create a Neon project and copy both connection strings: the pooled URL (host contains `-pooler`) for `DATABASE_URL`, and the direct URL for `DIRECT_URL`.
2. **Environment.** Add every variable from the table above to Vercel (Project → Settings → Environment Variables). Set `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` to the production URL. Set `NEXT_PUBLIC_DEMO_ENABLED=true` to show the **Try the demo** button (enabled on the live demo).
3. **Build.** `npm run build` runs `prisma generate && next build`, and `postinstall` regenerates the Prisma client so the build never starts with a stale client.
4. **Schema.** Apply migrations against the direct URL once per release: `npx prisma migrate deploy`.
5. **Webhook.** Create a Stripe webhook endpoint pointing at `https://<your-domain>/api/webhooks/stripe`, subscribe to the checkout/subscription/invoice events, and store the endpoint’s signing secret as `STRIPE_WEBHOOK_SECRET`.
6. **PDF note.** `pdfkit` loads its standard fonts from separate files at runtime, which Next’s file tracing does not detect automatically. `next.config.mjs` therefore externalizes `pdfkit`, `fontkit`, `linebreak`, and `png-js`, and adds `experimental.outputFileTracingIncludes` entries so `node_modules/pdfkit/**/*` ships with both PDF routes and the invoice pages. Both PDF routes also catch render failures and return `500 {"error":"PDF failed"}` instead of crashing the function.

---

</details>

<details>
<summary><b>Future improvements</b></summary>

## Future improvements

- **Organization slug rename** with redirects from the previous slug.
- **Postgres row-level security** so tenant isolation is enforced by the database as well as the application.
- **Rate limiting** on auth, public invoice, and checkout endpoints.

---

</details>

<details>
<summary><b>Author</b></summary>

## Author

**Fathima Jaza**

- LinkedIn: https://www.linkedin.com/in/fathima-jaza-298b11298/
- GitHub: https://github.com/Cleopatra-Jaza

Contributions, issues, and feedback are welcome.

</details>

