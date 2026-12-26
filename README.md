<div align="center">
  <img src="./docs/logo.svg" alt="Relay Rotary Brass Dial logo" width="56" height="56" />
  <h1>Relay</h1>
  <p><strong>Visual workflow automation studio for private Local Mac AI, cloud models, signed webhooks, and live signal telemetry.</strong></p>
  <p>
    <a href="https://rickylambert87.github.io/relay/"><strong>▶ Try the Live Interactive Preview</strong></a>
    &nbsp;·&nbsp;
    <a href="#feature-tour">Feature Tour</a>
    &nbsp;·&nbsp;
    <a href="#built-in-nodes">Built-In Nodes</a>
    &nbsp;·&nbsp;
    <a href="#step-by-step-local-setup">Local Setup</a>
    &nbsp;·&nbsp;
    <a href="#environment-variables-guide-plain-english-walkthrough">Environment Guide</a>
  </p>
</div>

<br />

![Relay Broadcast Signal Desk — interactive workflow canvas with Google Form trigger, Local Mac AI (Ollama Qwen 2.5), Claude Sonnet 4.5, Discord and Slack dispatch, clickable variable chips, and live VU telemetry](./docs/screenshots/relay-desk.png)

**Relay** is a visual workflow automation studio designed around the **Nocturne Console** interface — pairing warm espresso-and-brass hardware styling with interactive node routing, private **Local Mac AI** (`Ollama` and `LM Studio` over `127.0.0.1`), cloud AI providers, write-only AES-256 secret storage, signed webhooks, and live execution monitoring.

> **Want to explore Relay without installing anything?**  
> Open the [Live Interactive Preview](https://rickylambert87.github.io/relay/) directly in your browser on desktop or mobile — click **▶ Fire Signal** to watch signals route through the channels, click any node to inspect its settings, or explore **Flows**, **Vault**, and **VU Log**.

---

## Feature Tour

### 1. Broadcast Signal Desk — Visual Canvas, Local Mac AI & Live Telemetry
Shown in the hero console above, the **Desk** brings workflow design and inspection into one unified workspace:
- **Interactive Node Wiring:** Connect triggers, Local Mac AI (`127.0.0.1`), cloud AI models, HTTP requests, Discord, and Slack on a snap-to-grid canvas with automatic saving before runs.
- **Clickable `{{variable}}` Chips:** Insert dynamic values from previous steps (such as `{{googleForm.respondentEmail}}` or `{{json googleForm.responses}}`) with a single click — no memorising syntax.
- **Live Signal Telemetry:** Click **▶ Fire Signal** and watch each channel illuminate with per-node millisecond timings and real-time horizontal VU bars.

---

### 2. Signal Channels (`Flows`) — Manage All Automations in One View
Search, filter, create, and launch saved workflows with clear visibility into each channel's trigger source, connected steps, and latest run status.

![Relay Signal Channels view showing saved workflows, trigger badges, step counts, and run statuses](./docs/screenshots/relay-flows.png)

---

### 3. Encrypted Credentials Vault — Write-Only AES-256 Secret Storage
Store API keys for OpenAI, Anthropic, and Google Gemini alongside loopback endpoints for Local Mac AI. Secrets are encrypted on the server with **AES-256** and are **write-only** — once saved, raw key strings are never sent back to the browser.

![Relay Encrypted Vault showing write-only AES-256 credentials for Local Ollama, Anthropic Production, and Google Gemini Studio](./docs/screenshots/relay-vault.png)

---

### 4. VU Execution Log — Real-Time Statuses & Outbound Security Guard
Every run is recorded with studio-inspired vertical VU duration bars, live polling for active runs, full JSON outputs, and clear error diagnostics — including built-in **SSRF protection** that blocks outbound HTTP requests to private or cloud-metadata IPs before they leave your server.

![Relay VU Execution Log showing live running polling, completed signal timings, and an SSRF_BLOCKED outbound protection trace](./docs/screenshots/relay-vu-log.png)

---

### 5. Responsive Mobile Control Deck
Check active workflows, inspect channel timings, and fire signals smoothly from a phone without horizontal scrolling.

<table>
  <tr>
    <td width="320" align="center">
      <img src="./docs/screenshots/relay-mobile.png" alt="Relay Nocturne Console responsive mobile layout showing top channel bar and stacked workflow cards" width="290" />
    </td>
    <td valign="top">
      <br />
      <strong>Designed down to 390px viewports</strong>
      <ul>
        <li><strong>Compact Top Channel Bar:</strong> Quick one-tap switching between <code>DESK</code>, <code>FLOWS</code>, <code>VAULT</code>, <code>VU LOG</code>, and <code>AUTH</code>.</li>
        <li><strong>Stacked Rack Modules:</strong> Workflow steps flow into clean vertical cards with 44px+ touch targets and crisp status badges.</li>
        <li><strong>Live Preview Anywhere:</strong> Open <a href="https://rickylambert87.github.io/relay/">rickylambert87.github.io/relay</a> on your phone to test the responsive deck directly.</li>
      </ul>
    </td>
  </tr>
</table>

---

## Core Capabilities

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
docs/                        # Live interactive GitHub Pages preview and README screenshots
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

## Environment Variables Guide (Plain-English Walkthrough)

### What is a `.env` file?

Think of `.env` as a **private settings sheet** stored only on your own computer. It holds passwords, secret keys, and web addresses that Relay needs behind the scenes. It is listed in `.gitignore`, so Git will never upload your secrets publicly.

- **How to edit it:** Open the `Relay` folder in your editor (such as VS Code or Antigravity), click the `.env` file you created in Step 2, and paste each value inside the quotation marks (`"like-this"`).
- **Important:** Never add spaces around the `=` sign, and restart `npm run dev` whenever you edit `.env` so Relay picks up the changes.

> **Where do OpenAI, Anthropic (Claude), and Gemini API keys go?**  
> They do **not** go in `.env`. Once Relay is running and you sign in, open the **Vault** tab on the left dock and add your AI keys there — Relay encrypts and stores them per user automatically.

---

### Part 1 — The 5 Core Settings (Required to Start Relay)

You only need these **5 settings** to run Relay on your computer, create an account, build workflows, and use Local Mac AI. You can leave everything else in `.env` blank at first.

#### 1. `DATABASE_URL`
- **What it is:** The address of your PostgreSQL database — Relay's filing cabinet for user accounts, saved workflows, encrypted keys, and run history.
- **How to get it (choose Option A or Option B):**
  - **Option A — Free cloud database (easiest for beginners, e.g. Neon or Supabase):**
    1. Create a free account at **neon.tech** (or **supabase.com**) and create a new project named `relay`.
    2. Click **Connect** and copy the **PostgreSQL connection string** (it starts with `postgresql://...`).
    3. Paste it inside the quotes for `DATABASE_URL="..."`.
  - **Option B — Local PostgreSQL on your own computer:**
    1. Install PostgreSQL (or Postgres.app on Mac) and create an empty database named `relay`.
    2. Use this format (replacing `postgres:postgres` with your database username and password):
       `DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/relay"`
- **If left blank:** Relay cannot start or save any data.

#### 2. `ENCRYPTION_KEY`
- **What it is:** A private master padlock key Relay uses to scramble your API keys before saving them in the database.
- **How to create it:** Open **Terminal** and run:

```bash
openssl rand -hex 32
```

Copy the 64-character result and paste it into `ENCRYPTION_KEY="..."`.
- **Important warning:** Generate this **once** and keep a safe copy. If you change it later, Relay will no longer be able to unlock credentials saved with the old key.

#### 3. `BETTER_AUTH_SECRET`
- **What it is:** A private security stamp Relay uses to verify that logged-in browser sessions are genuinely yours (preventing forged logins).
- **How to create it:** Open **Terminal** and run:

```bash
openssl rand -base64 32
```

Copy the result and paste it into `BETTER_AUTH_SECRET="..."`.

#### 4. `BETTER_AUTH_URL`
- **What it is:** The web address where Relay handles sign-in and sign-out requests.
- **What to enter:**
  - Running on your own computer: keep `"http://127.0.0.1:3000"` (`127.0.0.1` is your computer's private local address and `3000` is the port Relay uses).
  - Published online later: change it to your live domain (for example `"https://relay.yourdomain.com"`).

#### 5. `NEXT_PUBLIC_APP_URL`
- **What it is:** The web address Relay shows when you copy webhook links from trigger nodes.
- **What to enter:**
  - Running locally: keep `"http://127.0.0.1:3000"`.
  - Testing external webhooks with ngrok or deployed online: set it to your public `https://...` URL.

---

### Part 2 — Optional Settings (Skip Until You Need Them)

Every group below is **completely optional**. Relay works smoothly with email/password login and Local Mac AI without setting any of these.

#### A. Google Form Trigger (`GOOGLE_FORM_WEBHOOK_SECRET`)
*Skip this unless you want a Google Form submission to start a workflow automatically.*

- **What it is:** A shared secret passcode sent by your Google Form script so strangers cannot trigger your workflow by guessing the URL.
- **How to create it:** Run this in **Terminal**:

```bash
openssl rand -hex 24
```

1. Paste the output into `GOOGLE_FORM_WEBHOOK_SECRET="..."` in `.env`.
2. Paste that exact same value into `WEBHOOK_SECRET` inside the Google Apps Script copied from Relay's **Google Form** trigger node.

#### B. Stripe Payment Trigger (`STRIPE_WEBHOOK_SECRET`)
*Skip this unless you want Stripe payment events (such as a completed sale) to start a workflow.*

- **What it is:** A signing secret from Stripe that lets Relay mathematically verify a payment event genuinely came from Stripe.
- **Where to get it:**
  1. Log in to your **Stripe Dashboard** and open **Developers → Webhooks**.
  2. Click **Add endpoint**, paste the Stripe webhook URL copied from Relay's **Stripe Event** node, and pick the events you want (for example `payment_intent.succeeded`).
  3. Click **Reveal** under **Signing secret** (starts with `whsec_...`) and paste it into `STRIPE_WEBHOOK_SECRET="..."`.

#### C. Social Sign-In Buttons — GitHub & Google
*Skip this if you are happy signing in with email and password.*

- **GitHub Sign-In (`GITHUB_CLIENT_ID` & `GITHUB_CLIENT_SECRET`):**
  1. On GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**.
  2. Set **Homepage URL** to `http://127.0.0.1:3000`.
  3. Set **Authorization callback URL** to `http://127.0.0.1:3000/api/auth/callback/github`.
  4. Copy the **Client ID** into `GITHUB_CLIENT_ID` and generate a **Client Secret** for `GITHUB_CLIENT_SECRET`.

- **Google Sign-In (`GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`):**
  1. Open **Google Cloud Console → APIs & Services → Credentials → Create Credentials → OAuth client ID** (choose **Web application**).
  2. Under **Authorized redirect URIs**, add `http://127.0.0.1:3000/api/auth/callback/google`.
  3. Copy the **Client ID** and **Client Secret** into `.env`.

#### D. Paid Subscriptions via Polar.sh (Off by Default)
*Skip this for personal or self-hosted use — billing is turned off by default so you can create unlimited workflows for free.*

| Variable | Plain-English Meaning |
| --- | --- |
| `ENABLE_BILLING` | Leave as `"false"` for free/local use. Change to `"true"` only if you want to require a paid Polar subscription to create workflows and credentials. |
| `NEXT_PUBLIC_ENABLE_BILLING` | Must match `ENABLE_BILLING` (`"false"` or `"true"`) so the sidebar knows whether to show Upgrade / Billing buttons. |
| `POLAR_ACCESS_TOKEN` | Your API access token from **Polar.sh → Settings → Developers**. |
| `POLAR_PRODUCT_ID` | The ID of the Pro subscription product you created inside Polar.sh. |
| `POLAR_SERVER` | Use `"sandbox"` while testing fake payments, or `"production"` for real payments. |
| `POLAR_SUCCESS_URL` | Where Polar sends users after checkout succeeds (default `"http://127.0.0.1:3000/workflows"`). |

#### E. Production Runner, Local Webhook Tunnel & Error Tracking
*Skip all of these while getting started locally.*

| Variable | Plain-English Meaning & When You Need It |
| --- | --- |
| `INNGEST_EVENT_KEY` & `INNGEST_SIGNING_KEY` | **Not needed locally** (when using `npm run inngest:dev`). Only needed when deploying Relay live using **Inngest Cloud** (found in your Inngest Cloud dashboard under *Manage → Keys*). |
| `NGROK_URL` | An **ngrok** tunnel creates a temporary public `https://` web address that forwards to your laptop so external services (like Stripe or Google Forms) can reach your computer while testing locally. Leave blank unless you use `npm run dev:all` with a static ngrok domain. |
| `SENTRY_DSN` & `NEXT_PUBLIC_SENTRY_DSN` | Optional crash-reporting address from **sentry.io**. Leave blank to keep error reporting completely off. |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Optional Sentry build settings used only if you want production builds to upload source maps to your own Sentry account. |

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
