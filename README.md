# Relay

**Relay** is a visual workflow automation studio for connecting triggers, private Local Mac AI models, cloud AI providers, HTTP APIs, Discord, and Slack on an interactive node canvas.

Built with the **Nocturne Console** visual design system, Relay lets you design multi-step automations, store encrypted credentials, run workflows on demand or via signed webhooks, and monitor every execution in real time.

---

## Features

- **Visual Node Canvas:** Drag, connect, and configure triggers and action nodes on an interactive React Flow canvas with snap-to-grid alignment, unsaved-change tracking, and automatic saving before runs.
- **Private Local Mac AI:** Run local models directly on your Mac via **Ollama** (`127.0.0.1:11434/v1`) or **LM Studio / MLX** (`127.0.0.1:1234/v1`) at zero API cost.
- **Cloud AI Providers:** Connect **OpenAI** (`gpt-4o-mini`, `gpt-4o`, `gpt-4.1-mini`, `o3-mini`), **Anthropic** (`claude-sonnet-4-5`, `claude-haiku-4-5`, `claude-opus-4-1`), and **Google Gemini** (`gemini-2.5-flash`, `gemini-2.5-pro`).
- **Dynamic Templating:** Pass outputs between steps using `{{variable}}` syntax (including `{{json variable}}` for objects) with clickable variable chips inside node settings.
- **Encrypted Credentials Vault:** Store API keys and local AI endpoints using server-side AES-256 encryption. Secrets are write-only and never returned to the browser.
- **Durable Background Execution & Live Status:** Powered by **Inngest** with tenant-scoped realtime updates so each node lights up live as it runs, plus a **VU Execution Log** with run durations, JSON outputs, and error traces.
- **Signed Webhooks:** Trigger workflows securely from **Google Forms** (`x-relay-secret` header) and **Stripe** (`stripe-signature` HMAC-SHA256 verification).
- **Flexible Authentication & Self-Hosted Mode:** Sign in with email and password immediately, with optional GitHub OAuth, Google OAuth, and optional Polar.sh billing.

---

## Built-In Nodes

| Category | Node | What It Does |
| --- | --- | --- |
| **Triggers** | **Manual Trigger** | Starts a workflow when you click **Fire Signal** on the canvas. |
| **Triggers** | **Google Form** | Starts automatically when a Google Form submission hits your verified webhook URL. |
| **Triggers** | **Stripe Event** | Starts automatically on signed Stripe events (such as `payment_intent.succeeded`). |
| **Local AI** | **Local Mac AI** | Runs prompts against Ollama or LM Studio on `127.0.0.1`. |
| **Cloud AI** | **OpenAI / Anthropic / Gemini** | Generates text using selectable models and your saved vault credentials. |
| **Actions** | **HTTP Request** | Sends `GET`, `POST`, `PUT`, `PATCH`, or `DELETE` requests to external HTTPS APIs with custom JSON headers and bodies. |
| **Actions** | **Discord** | Posts formatted messages to a Discord channel webhook. |
| **Actions** | **Slack** | Posts messages to a Slack Incoming Webhook or Workflow Builder trigger. |

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router, Turbopack), React 19, TypeScript 5 |
| Canvas & Styling | React Flow (`@xyflow/react`), Tailwind CSS v4, Radix UI |
| Typography | Syne (display), Manrope (body), Azeret Mono (code & telemetry) |
| API & Data | tRPC v11, TanStack Query v5, SuperJSON, Jotai, nuqs |
| Database | PostgreSQL with Prisma ORM |
| Authentication | Better Auth (Email/Password, optional GitHub & Google OAuth) |
| Background Runner | Inngest & Inngest Realtime |
| AI Integration | Vercel AI SDK (`ai`, `@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google`) |

---

## Project Structure

```text
prisma/
  schema.prisma              # Database models (User, Workflow, Node, Connection, Credential, Execution)
  migrations/                # PostgreSQL migration history
public/
  logos/                     # Relay logo and provider icons
src/
  app/
    (auth)/                  # Login and sign-up pages
    (dashboard)/(rest)/      # Workflows, Credentials Vault, and VU Execution Log pages
    (dashboard)/(editor)/    # Visual React Flow canvas editor
    api/                     # Better Auth, tRPC, Inngest, and webhook route handlers
  components/                # Broadcast dock, header, node selector, entity lists, UI primitives
  config/                    # Pagination constants, node component map, AI model defaults
  features/                  # Feature modules (auth, credentials, editor, executions, triggers, workflows)
  inngest/                   # Durable workflow runner, topological sort, realtime channel
  lib/                       # Auth, Prisma client, encryption, SSRF guard, webhook verification, templating
  trpc/                      # tRPC initialisation, server prefetching, React Query client
```

---

## Prerequisites

- **Node.js 20+** and **npm**
- **PostgreSQL** (local Postgres, Docker, Neon, or Supabase)
- *(Optional)* **Ollama** or **LM Studio** if you want to run Local Mac AI nodes

---

## Step-by-Step Local Setup

### 1. Install dependencies

```bash
npm install
```

Installs all required packages from `package-lock.json`.

### 2. Create your environment file

```bash
cp .env.example .env
```

Copies the template into a local `.env` file (excluded from Git).

### 3. Generate your local secrets

```bash
openssl rand -hex 32
```

Paste the result into `ENCRYPTION_KEY` in `.env` (used to encrypt saved credentials).

```bash
openssl rand -base64 32
```

Paste the result into `BETTER_AUTH_SECRET` in `.env` (used to sign login sessions).

Next, open `.env` and set `DATABASE_URL` to your PostgreSQL connection string.

### 4. Generate Prisma client and apply migrations

```bash
npx prisma generate
```

Generates the typed Prisma client into `src/generated/prisma`.

```bash
npx prisma migrate deploy
```

Creates all PostgreSQL tables and enums required by Relay.

### 5. Start the web app and background runner

Open two terminal windows in the project root:

**Terminal 1 — Next.js web app:**

```bash
npm run dev
```

Starts Relay on `http://127.0.0.1:3000`.

**Terminal 2 — Inngest local runner:**

```bash
npm run inngest:dev
```

Starts the local Inngest dev server so clicking **Fire Signal** executes workflows and streams live node statuses back to the canvas.

---

## Environment Variables Reference

### Core (Required)

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. |
| `ENCRYPTION_KEY` | 32-byte hex secret used to encrypt credentials in the vault. |
| `BETTER_AUTH_SECRET` | Random secret used by Better Auth to sign user sessions. |
| `BETTER_AUTH_URL` | Base URL for authentication callbacks (e.g. `http://127.0.0.1:3000`). |
| `NEXT_PUBLIC_APP_URL` | Public URL displayed when copying webhook endpoints from trigger nodes. |

### Optional Integrations

| Variable | When You Need It |
| --- | --- |
| `GOOGLE_FORM_WEBHOOK_SECRET` | Required when using the **Google Form** trigger (`x-relay-secret` header). |
| `STRIPE_WEBHOOK_SECRET` | Required when using the **Stripe Event** trigger (`whsec_...` from Stripe Dashboard). |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Enables **Continue with GitHub** sign-in. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Enables **Continue with Google** sign-in. |
| `ENABLE_BILLING` / `NEXT_PUBLIC_ENABLE_BILLING` | Set both to `"true"` alongside `POLAR_ACCESS_TOKEN` and `POLAR_PRODUCT_ID` to enable Polar.sh subscriptions (off by default). |
| `INNGEST_EVENT_KEY` / `INNGEST_SIGNING_KEY` | Required only when deploying to production Inngest. |
| `NGROK_URL` | Optional static ngrok URL for testing external webhooks locally via `npm run dev:all`. |
| `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` | Optional error tracking (disabled when blank). |

---

## Using Local Mac AI (Ollama or LM Studio)

1. Start **Ollama** (`http://127.0.0.1:11434`) or the **LM Studio** local server (`http://127.0.0.1:1234`) bound to `127.0.0.1`.
2. Inside any workflow, click **+** to open **Patch Channel** and add **Local Mac AI (Ollama / LM Studio)**.
3. Select the **Ollama (11434)** or **LM Studio / MLX (1234)** preset, enter the exact loaded model ID (for example `qwen2.5:14b-instruct` or `llama3.2:latest`), write your prompt, and click **Fire Signal**.

---

## Setting Up Webhooks

### Google Forms
1. Add a random secret to `GOOGLE_FORM_WEBHOOK_SECRET` in `.env`.
2. Add a **Google Form** trigger node to your canvas and open its settings.
3. Click **Copy Google Apps Script**, paste it into your Google Form's Script Editor, set `WEBHOOK_SECRET` to match your `.env` value, and attach an **On form submit** trigger.

### Stripe
1. Add a **Stripe Event** trigger node and copy its webhook URL.
2. In **Stripe Dashboard → Developers → Webhooks**, add that endpoint and pick the events you want to listen for.
3. Copy Stripe's signing secret (`whsec_...`) into `STRIPE_WEBHOOK_SECRET` in `.env`.

---

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Runs Next.js locally on `127.0.0.1:3000` with Turbopack. |
| `npm run inngest:dev` | Runs the local Inngest background workflow server. |
| `npm run dev:all` | Runs Next.js, Inngest, and ngrok together via `mprocs`. |
| `npm run build` | Creates an optimised production build. |
| `npm run start` | Starts the compiled production server. |
| `npm run lint` | Runs Biome lint and format checks. |
| `npm run format` | Formats source files with Biome. |
| `npx tsc --noEmit` | Runs strict TypeScript type-checking. |
| `npx prisma studio` | Opens a visual browser for your PostgreSQL database. |
