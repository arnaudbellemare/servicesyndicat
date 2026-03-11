# ServiceSyndicat UI Redesign: Bento Dashboard + Modern Co-Owner Experience

## Strategic Context

The strategic pivot document and all three expert panels (Christensen, Porter, Kim & Mauborgne, Taleb, Collins) agree: **the dual-portal architecture and cross-portal notifications are Nestreva's core differentiator**. The co-owner portal needs to feel so good that co-owners *demand* their building adopt it.

Current state: The HomePage is a flat tile grid with no personalized data. It works, but doesn't showcase the real-time cross-portal experience that makes Nestreva special.

## Design Philosophy: What Top Firms Are Doing (2025-2026)

**Inspiration sources:**
- **Linear** — Smart activity feed, keyboard-first, clean information density
- **Vercel Dashboard** — Bento grid with live data cards, beautiful dark mode
- **Apple Home** — Room-based card grouping, glassmorphism, status at a glance
- **Notion** — Personalized home with contextual widgets
- **Stripe Dashboard** — Financial summary cards with sparklines
- **Latch/SmartRent** — PropTech: building status, access, payments in one view

**Design principles we'll follow:**
1. **Bento Grid** — Variable-size cards that prioritize by importance, not alphabetical order
2. **Data-First** — Every card shows live data, not just a link label
3. **Progressive Disclosure** — Summary on card → detail on click
4. **Subtle Motion** — Staggered entrance animations, smooth transitions
5. **Frosted Glass + Depth** — Layered surfaces with backdrop-blur (already in design system)
6. **Contextual Priority** — Cards reorder based on what needs attention NOW
7. **Accessibility** — WCAG 2.1 AA, keyboard navigation, screen reader support
8. **Mobile-first** — Single column stack on mobile, bento grid on desktop

## Implementation Plan

### Phase 1: Smart Dashboard (HomePage Redesign)

**Replace the flat tile grid with a personalized Bento Dashboard**

#### New Components to Create:

**1. `src/components/dashboard/DashboardHero.tsx`**
- Time-based greeting (already exists in HomePage)
- Building name + unit number display
- Quick stats row: outstanding balance | open requests | next meeting

**2. `src/components/dashboard/FinanceCard.tsx`** (Large bento card — spans 2 cols)
- Current balance with color-coded status (green=paid, amber=pending, red=overdue)
- Next payment due date + amount
- Mini bar chart showing last 6 months payment history (pure CSS, no chart library)
- Quick action: "Pay now" or "View details" link
- Pulls from `condoFeesService.getCondoFeeSummary()`

**3. `src/components/dashboard/RequestsCard.tsx`** (Medium bento card)
- Count of open/in-progress requests
- Latest request with status badge
- Quick action: "New request" link
- Pulls from `requestsService.listRequests()`

**4. `src/components/dashboard/NotificationsCard.tsx`** (Medium bento card)
- Last 3 unread notifications with icons
- "View all" link
- Real-time updates via existing `subscribeToNotifications()`
- Pulls from `crossPortalNotificationsService`

**5. `src/components/dashboard/TenantCard.tsx`** (Small bento card — co-owners with tenants)
- Tenant name + lease expiry warning
- Document status (required docs pending)
- Quick link to `/locataire`
- Only visible if user has tenants

**6. `src/components/dashboard/MeetingsCard.tsx`** (Small bento card)
- Next upcoming meeting date + time
- Quick link to meeting detail

**7. `src/components/dashboard/DocumentsCard.tsx`** (Small bento card)
- Count of new/unread documents
- Latest shared document name
- Quick link to `/documents`

**8. `src/components/dashboard/QuickActions.tsx`** (Full-width action bar)
- Pill-shaped quick action buttons: "Submit request" | "View fees" | "Documents" | "My tenant"
- Scrollable on mobile
- Replaces the current tile grid as primary navigation for common tasks

**9. `src/components/dashboard/BentoGrid.tsx`** (Layout container)
- CSS Grid with named areas
- Responsive: 1 col mobile → 2 col tablet → 4 col desktop
- Variable card sizes: `span-1`, `span-2`, `span-full`
- Staggered fade-in animation via CSS `animation-delay`

#### Modified Files:

**10. `src/pages/HomePage.tsx`** — Complete rewrite
- Replace tile grid with BentoGrid + dashboard cards
- Keep the existing union/board tile sections for those roles (below the bento grid)
- Add data-fetching hooks for summary data
- Maintain bilingual support via existing `useLocale()`

**11. `src/styles/globals.css`** — Add new dashboard CSS
- Bento grid layout rules
- Card hover/focus states with subtle lift + glow
- Responsive breakpoints
- CSS-only mini chart styles
- Quick action pill styles
- Entrance animations (extend existing `@keyframes fadeSlideUp`)

### Phase 2: Enhanced Notification Center

**Transform the bell dropdown into a full notification experience**

#### New Components:

**12. `src/components/NotificationCenter.tsx`** — Full-page notification view
- Slide-in panel on desktop, full page on mobile
- Grouped by date: "Today", "Yesterday", "This week", "Older"
- Filter tabs: All | Financial | Requests | Documents | Meetings
- Mark all as read
- Each notification is clickable → deep links to relevant page

**13. `src/components/NotificationItem.tsx`** — Individual notification card
- Icon + color based on type (reuses existing getNotificationMeta pattern)
- Title, message, relative timestamp ("2h ago")
- Priority indicator (urgent = red left border)

#### Modified Files:

**14. `src/components/NotificationBell.tsx`** — Update
- On desktop: clicking bell opens slide-in NotificationCenter panel
- On mobile: navigates to `/notifications` full page
- Keep badge count behavior

**15. `src/router/index.tsx`** — Add notification route
- Add `{ path: "notifications", element: <NotificationCenter /> }`

### Phase 3: Bottom Navigation Upgrade

**Modern iOS-style tab bar with contextual actions**

#### Modified Files:

**16. `src/components/BottomNav.tsx`** — Redesign
- 4 tabs: Home | Requests | Notifications | Profile
- Active state with filled icon + label
- Notification badge on bell tab
- Frosted glass background (backdrop-filter: blur())
- Safe area inset for iPhone notch

### Phase 4: Tenant Self-Service Enhancement

**Make the tenant management experience feel like a first-class feature**

#### New Components:

**17. `src/components/tenant/TenantOverview.tsx`**
- At-a-glance tenant card with photo placeholder, lease dates, contact info
- Document completion progress ring (e.g., "2 of 3 documents uploaded")
- Lease expiry countdown (days remaining)

**18. `src/components/tenant/TenantDocumentChecklist.tsx`**
- Visual checklist of required documents with upload status
- Click-to-upload with drag-and-drop
- Real-time validation status (pending → approved/rejected)

#### Modified Files:

**19. `src/pages/MonLocatairePage.tsx`** — Visual upgrade
- Replace tab-based layout with card-based layout
- TenantOverview card at top
- Document checklist prominently featured
- Incidents shown as timeline, not list

### Phase 5: Design System Polish

**Consistent micro-interactions and visual refinements across all pages**

#### New/Modified Files:

**20. `src/styles/globals.css`** — Design system additions
- CSS custom properties for new bento card backgrounds
- Smooth page transitions
- Updated focus-visible styles for keyboard navigation
- New `.card-glass` utility class (frosted glass card variant)
- New `.card-glow` utility class (subtle border glow on hover)
- Skeleton loading states (CSS-only shimmer effect)

**21. `src/components/ui/Skeleton.tsx`** — New loading state component
- Configurable height/width
- Animated shimmer effect
- Used in all dashboard cards during data loading

**22. `src/components/ui/ProgressRing.tsx`** — New circular progress indicator
- SVG-based circular progress
- Used for document completion, payment status
- Configurable size, color, and value

## File Change Summary

### New Files (14):
```
src/components/dashboard/BentoGrid.tsx
src/components/dashboard/DashboardHero.tsx
src/components/dashboard/FinanceCard.tsx
src/components/dashboard/RequestsCard.tsx
src/components/dashboard/NotificationsCard.tsx
src/components/dashboard/TenantCard.tsx
src/components/dashboard/MeetingsCard.tsx
src/components/dashboard/DocumentsCard.tsx
src/components/dashboard/QuickActions.tsx
src/components/NotificationCenter.tsx
src/components/NotificationItem.tsx
src/components/tenant/TenantOverview.tsx
src/components/tenant/TenantDocumentChecklist.tsx
src/components/ui/Skeleton.tsx
src/components/ui/ProgressRing.tsx
```

### Modified Files (7):
```
src/pages/HomePage.tsx          — Complete rewrite to bento dashboard
src/components/NotificationBell.tsx — Updated to trigger NotificationCenter
src/components/BottomNav.tsx    — 4-tab redesign with notification badge
src/pages/MonLocatairePage.tsx  — Visual upgrade with card layout
src/router/index.tsx            — Add /notifications route
src/styles/globals.css          — Bento grid CSS, new card styles, animations
src/layouts/AppLayout.tsx       — NotificationCenter panel integration
```

### No New Dependencies
Everything uses existing stack: React 18, Tailwind CSS 4, Lucide icons, CSS custom properties. No new npm packages needed. Charts are pure CSS. Animations are CSS-only.

## Implementation Order

1. **BentoGrid + DashboardHero + QuickActions** — Layout foundation
2. **Skeleton + ProgressRing** — Loading states (needed by cards)
3. **FinanceCard** — Highest-impact card (money is always #1)
4. **RequestsCard + NotificationsCard** — Cross-portal showcase
5. **TenantCard + MeetingsCard + DocumentsCard** — Complete the grid
6. **HomePage rewrite** — Assemble everything
7. **globals.css additions** — All supporting styles
8. **NotificationCenter + NotificationItem** — Full notification experience
9. **NotificationBell update** — Wire to NotificationCenter
10. **BottomNav upgrade** — Mobile navigation with notification badge
11. **TenantOverview + TenantDocumentChecklist** — Tenant management polish
12. **MonLocatairePage visual upgrade** — Tenant page redesign
13. **AppLayout + Router updates** — Wire everything together

## Design Specifications

### Color Palette (extends existing CSS custom properties)
```css
/* Bento card accent backgrounds (dark mode) */
--card-finance: linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(16, 185, 129, 0.02));
--card-requests: linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(59, 130, 246, 0.02));
--card-alerts: linear-gradient(135deg, rgba(245, 158, 11, 0.08), rgba(245, 158, 11, 0.02));
--card-tenant: linear-gradient(135deg, rgba(168, 85, 247, 0.08), rgba(168, 85, 247, 0.02));
--card-meetings: linear-gradient(135deg, rgba(236, 72, 153, 0.08), rgba(236, 72, 153, 0.02));
--card-docs: linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(99, 102, 241, 0.02));
```

### Typography (uses existing Geist font)
- Hero title: 2rem / 700 / -0.03em
- Card title: 0.6875rem / 600 / uppercase / 0.05em tracking
- Card value: 1.75rem / 700 / -0.02em (for numbers like "$435.00")
- Card body: 0.875rem / 400

### Grid Breakpoints
- Mobile (<640px): 1 column, cards stack vertically
- Tablet (640-1023px): 2 columns
- Desktop (1024px+): 4 columns
- Max container: 1280px centered

### Animation Timing
- Card entrance: 400ms ease-out, staggered 60ms per card
- Card hover lift: 200ms ease, translateY(-2px)
- Notification slide-in: 300ms cubic-bezier(0.32, 0.72, 0, 1)
- Skeleton shimmer: 1.5s ease-in-out infinite

### Bento Grid Layout (Desktop)
```
┌─────────────────┬──────────┬──────────┐
│   HERO GREETING + STATS ROW             │
├─────────────────┴──────────┴──────────┤
│   QUICK ACTIONS (scrollable pills)      │
├──────────────────┬──────────┬─────────┤
│                  │          │         │
│   FINANCE CARD   │ REQUESTS │ NOTIF   │
│   (span 2)       │   CARD   │  CARD   │
│                  │          │         │
├─────────┬────────┼──────────┼─────────┤
│ TENANT  │MEETINGS│  DOCS    │         │
│  CARD   │  CARD  │  CARD    │         │
└─────────┴────────┴──────────┘         │
```

### Bento Grid Layout (Mobile)
```
┌─────────────────────────┐
│   HERO GREETING + STATS │
├─────────────────────────┤
│   QUICK ACTIONS (scroll)│
├─────────────────────────┤
│   FINANCE CARD (full)   │
├─────────────────────────┤
│   REQUESTS CARD (full)  │
├─────────────────────────┤
│   NOTIFICATIONS (full)  │
├─────────────────────────┤
│   TENANT CARD (full)    │
├─────────────────────────┤
│   MEETINGS (full)       │
├─────────────────────────┤
│   DOCS CARD (full)      │
└─────────────────────────┘
```
