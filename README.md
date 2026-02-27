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

Create a `.env` file with:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_TINYBIRD_TOKEN=optional-analytics-token
VITE_EMAIL_API_URL=optional-email-api
```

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
