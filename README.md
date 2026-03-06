# Gestion Syndicat

Plateforme de gestion syndicale - Union management platform

## Overview

Gestion Syndicat is a comprehensive union/syndicat management platform built with React, TypeScript, and Supabase. It enables union members and delegates to manage grievances, track collective bargaining, organize assemblies, and handle member dues.

## Features

- **Grievances (Plaintes)**: File and track union grievances with categorization and priority levels
- **Consultations**: Request union help and advice
- **Negotiations**: Track collective bargaining status and proposals
- **Assemblies**: Manage union meetings, votes, and attendance
- **Dues (Cotisations)**: Track member contributions and payment status
- **Resources**: Access union documents and tools
- **Bilingual**: Full French/English support
- **Real-time**: Live updates via Supabase subscriptions
- **PWA**: Progressive Web App support for mobile

## Tech Stack

- **Frontend**: React 18, TypeScript 5, Vite 6
- **Backend**: Supabase (Auth, Database, Realtime, Edge Functions)
- **Styling**: Custom CSS with design system
- **UI Components**: Radix UI primitives
- **Testing**: Vitest, Testing Library
- **Video**: Remotion for promotional videos

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

## Environment Variables

Create a `.env` file (see `.env.example` for full reference):

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_USER_PORTAL_URL=https://your-domain.com
VITE_MANAGER_PORTAL_URL=https://manager.your-domain.com
VITE_TINYBIRD_TOKEN=optional-analytics-token
VITE_EMAIL_API_URL=optional-email-api
VITE_SENTRY_DSN=optional-error-tracking
```

## Production Deployment

### Checklist

1. **Environment**
   - Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (required for real data)
   - Set `VITE_USER_PORTAL_URL` and `VITE_MANAGER_PORTAL_URL` to production URLs
   - Do not commit `.env` to version control

2. **Supabase**
   - Run migrations on the production Supabase project
   - Configure Row Level Security (RLS) policies for all tables
   - Set up storage buckets and policies if using file uploads

3. **Build**
   - Run `npm run build` — output is in `dist/`
   - Serve `dist/` with a static host (Vercel, Netlify, nginx, etc.)
   - Ensure the SPA fallback routes to `index.html` for client-side routing

4. **Optional**
   - Configure email provider (SendGrid, SES, etc.) for Edge Functions
   - Add Sentry or similar for error tracking
   - Enable PWA updates (Service Worker registers automatically in production)

### Optional Integrations

| Env Var | Purpose |
|---------|---------|
| `VITE_SENTRY_DSN` | Error tracking (Sentry) – auto-reports when set |
| `VITE_EMAIL_API_URL` | Client-side email – POSTs to this URL when set |
| `VITE_PAYMENT_API_URL` | Online condo fee payment – creates Square/Stripe link when set |

### Supabase Migration

Run the migration on your Supabase project:

```bash
supabase db push
# or apply supabase/migrations/20260101000000_service_syndicat_setup.sql manually
```

The migration creates: `cross_portal_notifications`, penalty columns, RLS policies, storage buckets.

### Demo Mode

When Supabase env vars are unset, the app runs in **demo mode** with in-memory data and a "DEMO" badge. For production, always configure Supabase so real authentication and data are used.

## Specification

See `docs/SPEC.md` for:

- Given/When/Then scenarios (co-owner fees, requests, RLS)
- Failure-handling specifications
- User–unit mapping and auth contract
- Requirement IDs and acceptance criteria
- Test strategy

## Project Structure

```
src/
├── analytics/       # Analytics (Tinybird, Web Vitals)
├── auth/            # Authentication (AuthProvider, hooks, services)
├── components/      # UI components
│   └── ui/          # Primitive components (Button, Card, Input)
├── i18n/            # Internationalization
├── layouts/         # AppLayout
├── lib/             # Utilities (supabaseClient, cn)
├── pages/           # Route components
├── reports/         # PDF report generation
├── router/          # React Router configuration
├── services/        # Business logic services
├── styles/          # Global CSS
├── test/            # Test setup
└── types/           # TypeScript types (Supabase schema)
```

## Database Schema

### Core Tables

- `profiles`: User profiles with union roles
- `members`: Extended member information
- `grievances`: Union grievances with status tracking
- `grievance_comments`: Comments on grievances
- `negotiations`: Collective bargaining sessions
- `negotiation_proposals`: Individual proposals
- `assemblies`: Union meetings
- `assembly_attendance`: Meeting attendance records
- `member_dues`: Dues payment tracking

## License

MIT
