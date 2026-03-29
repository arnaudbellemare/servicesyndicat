# ServiceSyndicat

A bilingual (FR/EN) co-owner and tenant portal for Quebec condo syndicates.
Built with React, Supabase, and Shopify Polaris.

## What This App Does

ServiceSyndicat is the **resident-facing portal** of a two-portal system
(the other being ManagerSyndicat for property managers). It provides:

- **Condo Fees** -- View monthly fees, payment history, and set up pre-authorized bank debits (PAD)
- **Requests & Services** -- Submit maintenance requests, order paid services (notary docs, FOBs), and request unit work requiring board approval
- **Grievances** (union members) -- File workplace complaints with task tracking
- **Documents** -- Access building documents, bylaws, and tenant document checklists
- **Meetings & Assemblies** -- View upcoming meetings, RSVPs, and assembly agendas
- **Board Tools** -- Technical todos, damage approvals, contingency studies, invoices (board members only)
- **Notifications** -- Real-time cross-portal notifications from managers
- **Budget** -- Building budget overview and account statements (PDF export)

## Prerequisites

- Node.js 18+
- pnpm 9+ (`corepack enable && corepack prepare pnpm@latest`)
- A Supabase project (or use demo mode without one)

## Getting Started

1. **Clone and install**
   ```bash
   git clone <repo-url>
   cd ServiceSyndicat
   pnpm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` with your Supabase URL and anon key (never commit real keys). For cross-portal links, set `VITE_MANAGER_PORTAL_URL` to your ManagerSyndicat dev URL. For **guest mode** without Supabase, set `VITE_DEMO_GUEST_EMAIL` (and optionally `VITE_DEMO_GUEST_PASSWORD`).

3. **Run database migrations**
   ```bash
   supabase db push
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```
   App runs at `http://localhost:5173`.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_SUPABASE_URL` | Yes* | Supabase project URL (`NEXT_PUBLIC_SUPABASE_URL` also accepted) |
| `VITE_SUPABASE_ANON_KEY` | Yes* | Supabase anonymous key (`NEXT_PUBLIC_SUPABASE_ANON_KEY` also accepted) |
| `VITE_PUBLIC_SITE_URL` | Prod | Origin for auth email links (must match Supabase redirect allow list) |
| `VITE_USER_PORTAL_URL` / `VITE_SERVICE_PORTAL_URL` | No | This portal’s public URL; defaults to current browser origin |
| `VITE_MANAGER_PORTAL_URL` | No† | Manager portal base URL for links and role switcher |
| `VITE_DEMO_GUEST_EMAIL` | Guest mode | Required if Supabase is unset (local guest login) |
| `VITE_DEMO_GUEST_PASSWORD` | No | Password for guest mode (optional; can be empty) |
| `VITE_TINYBIRD_TOKEN` | No | Tinybird analytics token |
| `VITE_SENTRY_DSN` | No | Sentry error tracking DSN |
| `VITE_PAYMENT_API_URL` | No | Square/Stripe payment link API |
| `VITE_PAD_API_URL` | No | Pre-authorized debit setup endpoint |
| `VITE_PAD_COLLECTION_API_URL` | No | PAD collection initiation endpoint |
| `VITE_EMAIL_API_URL` | No | Fallback email API URL |

\*For production users and managers, both are required.  
†Required for “manager portal” links and switching when those features are used.

Without Supabase credentials, the app runs in **guest mode** with mock data only if `VITE_DEMO_GUEST_EMAIL` is set (see `.env.example`).

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start Vite dev server |
| `pnpm build` | TypeScript check + Vite production build |
| `pnpm preview` | Preview production build locally |
| `pnpm typecheck` | Run TypeScript compiler checks only |
| `pnpm test` | Run Vitest in watch mode |
| `pnpm test:run` | Run tests once |
| `pnpm test:coverage` | Run tests with coverage report |
| `pnpm validate-env` | Check required `VITE_*` / `NEXT_PUBLIC_*` vars (also `npm run validate-env`) |
| `pnpm validate-env:strict` | Same + require site URL for production-style deploys |
| `pnpm health-check` | `GET` Supabase Auth `/health` using env URL + anon key |

Production security and launch checklists: **`docs/PRODUCTION_RLS_RPC_STORAGE_LOCKDOWN.md`**, **`docs/PRODUCTION_GO_LIVE_CHECKLIST.md`**, **`docs/RUNBOOK_PRODUCTION.md`**.

## Folder Structure

```
src/
├── analytics/      Web vitals + Tinybird page tracking
├── auth/           Auth provider, hooks, role detection
├── components/
│   ├── dashboard/  Dashboard bento grid cards
│   ├── tenant/     Tenant-specific components
│   └── ui/         Design system primitives (Badge, Button, Card, etc.)
├── i18n/           Locale provider (FR/EN)
├── layouts/        App shell layout
├── lib/            Supabase client, constants, utilities
├── pages/
│   └── board/      Board-member-only pages
├── reports/        PDF report generators (jsPDF)
├── router/         React Router configuration
├── services/       Supabase data access layer (one file per domain)
├── styles/         Global CSS (Tailwind v4)
├── test/           Test setup
└── types/          Supabase TypeScript types
```

## Tech Stack

- **Framework**: React 18 + TypeScript
- **Build**: Vite 6 with SWC
- **Styling**: Tailwind CSS v4 + Shopify Polaris components
- **Backend**: Supabase (Postgres, Auth, Realtime, Storage, Edge Functions)
- **Analytics**: Tinybird + web-vitals
- **Error Tracking**: Sentry
- **Reports**: jsPDF for PDF generation
- **PWA**: vite-plugin-pwa + Workbox

## Deployment

Configured for Vercel. The `vercel.json` rewrites all routes to `index.html`
for client-side routing:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

## Demo Mode

When Supabase env vars are unset, the app runs in **demo mode** with in-memory
data and a "DEMO" badge. For production, always configure Supabase so real
authentication and data are used.

## Database Migrations

```bash
supabase db push
# or apply manually: supabase/migrations/20260101000000_service_syndicat_setup.sql
```

The migrations create: tables, RLS policies, storage buckets, and cross-portal
notification infrastructure.

## Specification

See `docs/SPEC.md` for Given/When/Then scenarios, RLS policies, auth contracts,
and acceptance criteria.

## Related

- **ManagerSyndicat** -- Admin portal for property managers
  (runs on `VITE_MANAGER_PORTAL_URL`)
