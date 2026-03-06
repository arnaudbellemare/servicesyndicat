# ServiceSyndicat (Gestion Syndicat) - Implementation Plan

## Overview
Creating a union/syndicat management platform adapted from the Gestion Velora service management system.

## Key Adaptations

### Branding Changes
- **Name**: Gestion Velora → Gestion Syndicat
- **Theme**: Service/tech focus → Union/solidarity focus
- **Colors**: Keep forest green (#2d6a4f) as it fits union solidarity theme

### Data Model Mapping
| Service (Original) | Syndicat (New) | Description |
|-------------------|----------------|-------------|
| Tickets | Grievances (Plaintes) | Member grievances and complaints |
| Service Calls | Consultation Requests | Member requests for help |
| Orders | Dues/Contributions | Member dues payment tracking |
| Quotes | Negotiations | Collective bargaining proposals |
| Projects | Campaigns | Union campaigns and actions |
| Shop | Resources | Union resources and documents |
| Tracking | Follow-ups | Follow-up on all union activities |

### Database Schema Adaptations

**profiles** (keep similar, roles adapted):
- `id`, `full_name`, `phone`, `created_at`, `updated_at`
- `role`: "admin" | "delegate" | "member" | "steward"

**grievances** (was tickets):
- `id`, `title`, `description`
- `status`: "submitted" | "under_review" | "in_negotiation" | "resolved" | "withdrawn" | "escalated"
- `priority`: "low" | "medium" | "high" | "urgent"
- `category`: "working_conditions" | "discrimination" | "harassment" | "wages" | "benefits" | "termination" | "other"
- `member_name`, `member_email`, `member_phone`
- `employer_name`, `workplace_location`
- `created_by`, `assigned_to`
- `created_at`, `updated_at`, `resolution_date`

**grievance_comments** (was ticket_comments):
- Same structure, adapted naming

**negotiations** (new, similar to quotes):
- `id`, `title`, `description`
- `status`: "preparation" | "in_progress" | "stalled" | "agreement_reached" | "ratified" | "rejected"
- `employer_name`, `sector`
- `start_date`, `end_date`, `next_meeting_date`
- `chief_negotiator`, `negotiation_team`
- `created_at`, `updated_at`

**negotiation_proposals** (new):
- `id`, `negotiation_id`
- `category`: "wages" | "benefits" | "working_hours" | "safety" | "grievance_procedure" | "other"
- `description`, `union_position`, `employer_response`
- `status`: "proposed" | "under_discussion" | "accepted" | "rejected" | "compromised"
- `created_at`, `updated_at`

**assemblies** (new):
- `id`, `title`, `description`
- `type`: "general" | "special" | "ratification" | "strike_vote"
- `scheduled_date`, `location` | `virtual_link`
- `quorum_required`, `quorum_achieved`
- `status`: "scheduled" | "in_progress" | "completed" | "postponed" | "cancelled"
- `minutes_url`, `created_at`, `updated_at`

**assembly_attendance** (new):
- `id`, `assembly_id`, `member_id`
- `attended`, `proxy_for`, `voted`
- `created_at`

**member_dues** (new, adapted from orders):
- `id`, `member_id`
- `period_month`, `period_year`
- `amount_due`, `amount_paid`, `payment_date`
- `payment_method`: "payroll_deduction" | "direct_deposit" | "cheque" | "cash"
- `status`: "pending" | "partial" | "paid" | "overdue" | "waived"
- `created_at`, `updated_at`

**members** (extended profiles):
- `id`, `member_number` (unique)
- `full_name`, `email`, `phone`
- `workplace`, `department`, `job_title`
- `hire_date`, `membership_date`
- `status`: "active" | "inactive" | "suspended" | "on_leave"
- `dues_status`: "current" | "overdue" | "exempt"
- `created_at`, `updated_at`

### Workflow Tiles (HomePage)
1. **Consultation** - Request union consultation/help
2. **Plainte** - File a grievance
3. **Négociation** - View/track collective bargaining
4. **Assemblée** - Union meetings and votes
5. **Cotisations** - Dues and contributions
6. **Suivi** - Track all union activities

### Route Mapping
| Original Route | New Route | Page Component |
|---------------|-----------|----------------|
| / | / | HomePage |
| /boutique | /ressources | ResourcesPage |
| /appel-service | /consultation | ConsultationPage |
| /commandes | /cotisations | DuesPage |
| /soumission | /negociations | NegotiationsPage |
| /suivi | /suivi | TrackingHubPage |
| /suivi/:categoryId | /suivi/:categoryId | TrackingCategoryPage |
| /tickets | /plaintes | GrievancesPage |
| /tickets/:ticketId | /plaintes/:grievanceId | GrievanceDetailPage |
| /auth | /auth | AuthPage |

## File Structure

```
/Users/cno/ServiceSyndicat/
├── package.json                    # Same dependencies, updated name
├── vite.config.ts                  # Same config
├── tsconfig.json                   # Same config
├── tsconfig.app.json               # Same config
├── tsconfig.node.json              # Same config
├── vitest.config.ts                # Same config
├── index.html                      # Updated title/branding
├── .env.example                    # Same env vars
├── .gitignore                      # Same
├── README.md                       # Updated for union platform
│
├── src/
│   ├── main.tsx                    # Entry point (adapted branding)
│   ├── App.tsx                     # Same structure
│   ├── env.d.ts                    # Same
│   │
│   ├── types/
│   │   └── supabase.ts             # Updated union types
│   │
│   ├── lib/
│   │   ├── supabaseClient.ts       # Same
│   │   └── cn.ts                   # Same
│   │
│   ├── router/
│   │   └── index.tsx               # Updated routes
│   │
│   ├── layouts/
│   │   └── AppLayout.tsx           # Updated branding
│   │
│   ├── i18n/
│   │   └── LocaleProvider.tsx      # Same (French/English)
│   │
│   ├── auth/
│   │   ├── AuthProvider.tsx        # Same
│   │   ├── authService.ts          # Same
│   │   ├── hooks.ts                # Same
│   │   └── useUserRole.ts          # Updated roles
│   │
│   ├── services/
│   │   ├── grievancesService.ts    # Adapted from ticketsService
│   │   ├── negotiationsService.ts  # New
│   │   ├── assembliesService.ts    # New
│   │   ├── duesService.ts          # New
│   │   ├── notificationService.ts  # Same pattern
│   │   └── emailService.ts         # Same
│   │
│   ├── analytics/
│   │   ├── tinybird.ts             # Same
│   │   ├── pageTracking.ts         # Same
│   │   └── webVitals.ts            # Same
│   │
│   ├── reports/
│   │   └── grievanceReport.ts      # Adapted from ticketReport
│   │
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx          # Same
│   │   │   ├── Card.tsx            # Same
│   │   │   └── Input.tsx           # Same
│   │   ├── CreateGrievanceDialog.tsx   # Adapted
│   │   ├── GrievanceStatusBadge.tsx    # Adapted
│   │   └── UserGuideModal.tsx          # Updated content
│   │
│   ├── pages/
│   │   ├── HomePage.tsx                 # Updated tiles
│   │   ├── ResourcesPage.tsx            # Adapted from Boutique
│   │   ├── ConsultationPage.tsx         # Adapted from ServiceRequest
│   │   ├── GrievancesPage.tsx           # Adapted from Tickets
│   │   ├── GrievanceDetailPage.tsx      # Adapted from TicketDetail
│   │   ├── DuesPage.tsx                 # Adapted from Orders
│   │   ├── NegotiationsPage.tsx         # Adapted from Quotes
│   │   ├── TrackingHubPage.tsx          # Updated categories
│   │   ├── TrackingCategoryPage.tsx     # Updated
│   │   ├── AuthPage.tsx                 # Same
│   │   └── NotFoundPage.tsx             # Same
│   │
│   ├── styles/
│   │   └── globals.css              # Same (union-appropriate colors)
│   │
│   └── test/
│       └── setup.ts                 # Same
│
├── supabase/
│   ├── config.toml                  # Same config
│   └── functions/
│       └── send-notification/
│           └── index.ts             # Updated for grievances
│
├── remotion/
│   ├── index.ts                     # Updated
│   └── SyndicatShowcaseVideo.tsx    # Adapted from ServiceShowcase
│
├── scripts/
│   └── capture-ui-shots.mjs         # Same
│
└── public/
    └── (assets)                     # Updated logos if needed
```

## Implementation Phases

### Phase 1: Project Setup
1. Create directory structure
2. Copy config files (package.json, tsconfig, vite.config, etc.)
3. Set up Supabase types

### Phase 2: Core Infrastructure
1. Create lib files (supabaseClient, cn)
2. Create auth files (AuthProvider, authService, hooks, useUserRole)
3. Create i18n/LocaleProvider
4. Create analytics files

### Phase 3: Service Layer
1. Create grievancesService (adapted from ticketsService)
2. Create negotiationsService
3. Create assembliesService
4. Create duesService
5. Create notificationService and emailService

### Phase 4: UI Components
1. Create ui components (Button, Card, Input)
2. Create CreateGrievanceDialog
3. Create GrievanceStatusBadge
4. Create UserGuideModal

### Phase 5: Pages
1. Create HomePage with union workflow tiles
2. Create ResourcesPage
3. Create ConsultationPage
4. Create GrievancesPage and GrievanceDetailPage
5. Create DuesPage
6. Create NegotiationsPage
7. Create TrackingHubPage and TrackingCategoryPage
8. Create AuthPage and NotFoundPage

### Phase 6: Layout and Routing
1. Create AppLayout with union branding
2. Create router with union routes

### Phase 7: Entry Points
1. Create main.tsx
2. Create App.tsx
3. Create index.html

### Phase 8: Supabase Edge Function
1. Create send-notification edge function

### Phase 9: Remotion Video
1. Create SyndicatShowcaseVideo

### Phase 10: Scripts and Assets
1. Copy capture-ui-shots script
2. Create .env.example

## Color Scheme (Union-Appropriate)
- Primary: Forest Green (#2d6a4f) - solidarity, growth
- Secondary: Gold/Amber (#dda15e) - worker solidarity, caution
- Background: Warm off-white (#fafaf5)
- Dark mode: Deep charcoal (#111110)

## Typography
- Same: Plus Jakarta Sans + JetBrains Mono

## Key Features Preserved
1. Bilingual French/English support
2. Dark/light theme toggle
3. Real-time updates via Supabase
4. Demo mode without Supabase
5. PWA support
6. PDF report generation
7. Email notifications
8. User guide modal
9. Role-based access control

## New Union-Specific Features
1. Grievance filing with categorization
2. Collective bargaining tracking
3. Union assembly management
4. Member dues tracking
5. Campaign/action management
6. Workplace mapping
7. Negotiation proposal tracking
8. Voting/ratification tools

---

## Test Strategy

See `docs/SPEC.md` for Given/When/Then scenarios, failure handling, and requirement IDs.

### Unit tests
- **Scope**: Services with mocked Supabase client
- **Coverage**: Demo vs real branch; `listCondoFees`, `getCondoFee`, `createRequest`, etc.
- **Tools**: Vitest (already configured)

### Integration tests
- **Scope**: Supabase + RLS with test project
- **Coverage**: Co-owner can read own fees; co-owner cannot read other unit's fees
- **Tools**: Vitest + Supabase local or test project

### E2E tests
- **Scope**: Critical user flows (login, view fees, submit request, export PDF)
- **Tools**: Playwright (in devDependencies)

### Security tests
- **Scope**: RLS policies
- **Coverage**: Automated cross-unit access denial tests
