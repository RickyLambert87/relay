# Relay — Nocturne Console

**Relay** is an analog-inspired visual workflow automation console built with Next.js 15, React Flow, PostgreSQL (Prisma), Better Auth, Inngest, and the Vercel AI SDK. It lets you connect triggers, **private Local Mac AI (Ollama / LM Studio)**, cloud AI models (OpenAI, Anthropic, Google Gemini), HTTP APIs, Discord, and Slack on a warm espresso-and-brass signal deck.

---

## What Changed From the Original Archive (`nodebase-n8n`)

- **New Identity & Theme:** Rebuilt as **Relay — Nocturne Console** with a custom Rotary Brass Dial SVG mark, warm roasted espresso (`#12100E`), smoked walnut (`#1A1714`), gunmetal bronze (`#221E1A`), tungsten brass (`#E09132`), and phosphor mint (`#52C98A`) palette, `Syne` + `Manrope` + `Azeret Mono` Google Fonts, compact 80px broadcast channel-strip dock, vertical VU-meter execution cards, and quiet under-the-hood `prefers-reduced-motion` support.
- **Local Mac AI Support:** Added a dedicated **Local Mac AI** node (`LOCAL_AI`) for private, zero-cost Ollama (`127.0.0.1:11434/v1`) and LM Studio / MLX (`127.0.0.1:1234/v1`) inference, plus model selectors on OpenAI, Anthropic, and Gemini nodes.
- **Security Hardening:**
  - Stripped the hardcoded third-party Sentry DSN, AI prompt exfiltration, and demo crash routes (`/sentry-example-page`, `/api/sentry-example-api`).
  - Added HMAC-SHA256 signature verification on `/api/webhooks/stripe` and constant-time secret verification on `/api/webhooks/google-form`.
  - Replaced 9 unauthenticated global realtime channels with **1 authenticated, ownership-verified Inngest Realtime channel per workflow**.
  - Added an **SSRF URL & IP guard** blocking private LAN/loopback/cloud-metadata targets on HTTP, Discord, and Slack nodes (and strictly pinning Local Mac AI to `127.0.0.1` / `localhost`).
  - Made the **Credentials Vault** strictly write-only so encrypted ciphertext is never returned to the browser and editing a label never double-encrypts your key.
  - Made **Polar.sh billing optional** (`ENABLE_BILLING=false` by default) so self-hosted and local users can create workflows immediately.
- **Core Bug Fixes:** Fixed `toposort` self-edge crashes with disconnected nodes, failed-run `completedAt` timestamps, Handlebars HTML-escaping corruption, AI SDK `result.text` parsing, Slack `{ text }` payloads, auto-save before running flows, delete confirmation modals, clickable `{{variable}}` chips, `<Suspense>` placement, and sign-out cache clearing.

---

## Step-by-Step Local Setup

### 1. Copy the environment template

```bash
cp .env.example .env
```

Creates your local `.env` file (ignored by Git).

### 2. Generate your encryption & auth secrets

Run these two commands and paste the outputs into `ENCRYPTION_KEY` and `BETTER_AUTH_SECRET` inside `.env`:

```bash
openssl rand -hex 32
```

Use this value for `ENCRYPTION_KEY`.

```bash
openssl rand -base64 32
```

Use this value for `BETTER_AUTH_SECRET`.

### 3. Connect PostgreSQL and apply migrations

Set `DATABASE_URL` in `.env` to your PostgreSQL database, then install packages (if needed), generate the Prisma client, and apply migrations:

```bash
npm install
```

Installs dependencies from `package-lock.json`.

```bash
npx prisma generate
```

Generates the typed Prisma client into `src/generated/prisma`.

```bash
npx prisma migrate deploy
```

Applies all database tables including the `LOCAL_AI` enum values and foreign-key safety update.

### 4. Start Relay and the local Inngest runner

Open two terminal tabs inside this folder:

**Terminal 1 — Next.js web app (bound to `127.0.0.1:3000`):**

```bash
npm run dev
```

Starts the Relay app at `http://127.0.0.1:3000`.

**Terminal 2 — Inngest local background runner:**

```bash
npm run inngest:dev
```

Starts the local Inngest dev server so clicking **Run Flow** executes workflow steps and streams live node statuses back to your canvas.

---

## Using Private Local Mac AI (Ollama or LM Studio)

1. Start **Ollama** (`http://127.0.0.1:11434`) or **LM Studio** local server (`http://127.0.0.1:1234`) bound strictly to `127.0.0.1`.
2. In Relay, open any workflow, click **+**, and add **Local Mac AI (Ollama / LM Studio)**.
3. Pick the **Ollama (11434)** or **LM Studio / MLX (1234)** preset button, enter your loaded model ID (for example `qwen2.5:14b-instruct` or `llama3.2:latest`), write your prompt, and click **Run Flow**.

---

## Configuring Webhooks (Optional)

### Google Form Webhook
1. Generate a random token and add it to `GOOGLE_FORM_WEBHOOK_SECRET` in `.env`:

```bash
openssl rand -hex 24
```

2. Add a **Google Form** trigger node to your workflow, open its settings, copy the generated Google Apps Script, and paste the same secret into `WEBHOOK_SECRET`.

### Stripe Webhook
1. Add a **Stripe Event** trigger node and copy its webhook URL into **Stripe Dashboard → Developers → Webhooks** (or test locally with Stripe CLI / ngrok).
2. Paste Stripe's signing secret (`whsec_...`) into `STRIPE_WEBHOOK_SECRET` in `.env`. Relay verifies every request with HMAC-SHA256 before running the workflow.

---

## Verification & Known Notes

- **Quality checks:** Run `npx tsc --noEmit`, `npm run lint`, and `npm run build` after changes.
- **Database migrations:** Always back up your database before running migrations against staging or production.
- **Dependency audit:** The inherited `package-lock.json` contains transitive npm advisories (including Next.js `15.5.4`); upgrading dependencies is tracked as an optional follow-up so the initial port stays stable and predictable.
