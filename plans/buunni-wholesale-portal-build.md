# Buunni Wholesale Portal — Demo Build Plan

## Context

This repo is a live sales demo for Elias (owner of Buunni Coffee), promised in a
cold-outreach follow-up. Elias's wholesale ops today run on inquiry form → email →
phone → manual quoting → manual invoicing, weekly per account. The portal must make
wholesale feel as effortless as retail, and the prospect will click through it live.

The scaffold (Next.js 16 + TS + Tailwind v4) and the full Buunni brand system
(`app/globals.css`, fonts wired in `app/layout.tsx`) are done. Everything in the
handoff's "what's LEFT" list is unbuilt: no `lib/`, no `components/`, no
`app/(portal)/`, and `app/page.tsx` is still the create-next-app scaffold. The app
currently cannot run because `app/layout.tsx` imports `@/lib/session`, which does not
exist yet.

The demo must showcase 5 promised features: (1) per-account login with negotiated
pricing, (2) two-click reorder, (3) standing orders on a schedule, (4) net-terms
auto-generated invoices, (5) order history + multiple buyers per account.

### Confirmed scope decisions (this session)
- **Live mutations, persisted to `localStorage`.** Reorder, pause/resume standing
  orders, and pay-invoice actually change state and survive refresh.
- **Reorder-only ordering, no cart.** The catalog is the negotiated-pricing showcase
  (per-account price vs struck-through retail). New orders are created via two-click
  reorder and by standing orders; there is no cart/checkout flow.
- **Demo-rich seed data** so the portal looks lived-in during a walkthrough.

### Brand alignment (checked against buunnicoffee.com)
Pulled the live site. It is a Shopify store, so many hex values are third-party
widget chrome (the purples/pinks are the Okendo reviews widget, not Buunni).
Buunni's actual brand: deep browns (`#532c11`, `#402117`), warm creams (`#eddcba`,
`#faf7e3`, `#fff5d7`), and a **signature gold/amber accent** (`#fdb917` / `#ea9101` /
`#ffcf2a`). Brand voice: "Savor Ethiopia's Authentic Soul in Every Sip", weekly
roasted, directly sourced, "every coffee tells a story".

**Palette change (confirmed):** shift the primary accent from the scaffolded
terracotta to Buunni's gold/amber. Update `app/globals.css` `@theme`:
- New primary accent ~`#e0920f` (hover/active ~`#c47a08`) for buttons, links,
  active nav. Add as e.g. `--color-amber` / `--color-amber-dark`.
- Keep clay `#bc5239` as a small secondary accent (used sparingly).
- Cream/paper/espresso/bark base and existing `--color-gold #c8964a` already match
  the real site; leave them. Fonts (Fraunces / Hanken / JetBrains Mono) stay as
  locked — Buunni's own condensed-DIN UI font is not worth swapping the system for.
This is the one deviation from the handoff's "locked aesthetic", made at Alaba's
request to match the real brand for the live walkthrough.

### Next.js 16 specifics confirmed (from `node_modules/next/dist/docs/01-app`)
- `params` is now a `Promise`. The `orders/[id]` page is a client component, so it
  reads the id via `useParams()` (or `use(params)`).
- Route groups `(portal)` are excluded from the URL path — `/dashboard`, not
  `/portal/dashboard`.
- All portal pages are **client components** (`"use client"`) since session and the
  mutable data store live in `localStorage` / React context.

## Architecture

Two `localStorage`-backed React contexts, both client-only with mount-time hydration
to avoid SSR mismatch:

- **Session** (`lib/session.tsx`) — already imported by `app/layout.tsx`. Holds the
  selected account id. `SessionProvider` + `useSession()` → `{ accountId, setAccount,
  signOut }`.
- **Store** (`lib/store.tsx`) — holds the *mutable* dataset (orders, standing orders,
  invoices) seeded from `lib/data.ts` on first load, hydrated from `localStorage` on
  mount, and persisted on every mutation. Mounted in the `(portal)` layout so the
  account picker stays lightweight.

Seed data and types live in `lib/data.ts` (pure, no React): accounts, products,
buyers are read-only reference data; orders / standing orders / invoices are the
seed for the mutable store.

## Files to create

### Brand
- `app/globals.css` — update `@theme` to add Buunni gold/amber primary accent
  (`#e0920f` / `#c47a08`), demote terracotta to secondary. Existing brand classes
  (`.tabular`, `.eyebrow`, `.rise`) and fonts unchanged.

### Data + state layer
- `lib/session.tsx` — `SessionProvider`, `useSession()`. Key `buunni:account`.
  Render children after mount-hydration; expose `setAccount(id)` and `signOut()`.
- `lib/data.ts` — types + demo-rich seed:
  - `Account` { id, name, type (cafe|grocer|roaster), initials, netTerms (15|30),
    pricing: Record<productId, number>, memberSince }
  - `Product` { id, name, origin, roast, format, size, retailPrice }
  - `Buyer` { id, accountId, name, role, email, lastActive }
  - `Order` { id, accountId, buyerId, date, status (delivered|processing|scheduled),
    lines: {productId, qty, unitPrice}[], invoiceId }
  - `StandingOrder` { id, accountId, buyerId, cadence (weekly|biweekly), nextRun,
    lines, status (active|paused) }
  - `Invoice` { id, accountId, orderId, terms (15|30), issueDate, dueDate,
    status (paid|due|overdue), amount }
  - Seed: 3 accounts (e.g. Sweetleaf Café, Variety Coffee, a grocer) each with
    **distinct negotiated `pricing`**; ~8 Buunni products (Yirgacheffe, Sidamo,
    Harrar, espresso blend, decaf, etc. across whole-bean/ground + sizes);
    4–6 past orders per account; 1–2 standing orders per account; invoices spanning
    paid/due/overdue; 2–3 buyers per account with roles.
- `lib/store.tsx` — `StoreProvider`, `useStore()`. State `{ orders, standingOrders,
  invoices }`, key `buunni:store:v1`. Selectors are filtered by current `accountId`.
  Actions:
  - `reorder(orderId)` → clone lines + current negotiated unit prices into a new
    order (today, status `processing`) **and auto-generate a matching invoice**
    (issueDate today, dueDate = today + account.netTerms, status `due`). Prepend both.
    This single action demonstrates features 2 and 4 together.
  - `toggleStandingOrder(id)` → active ⇄ paused.
  - `payInvoice(id)` → status `paid`.
  - (optional) `runStandingOrderNow(id)` → same as reorder but from a standing order.
- `lib/format.ts` — `money(n)`, `date(d)`, `relativeDate(d)`, `dueLabel(invoice)`.

### UI primitives — `components/ui/`
Lightweight, no external UI lib. `Button` (primary clay / ghost / subtle), `Card`,
`Badge`/`StatusPill` (variants: paid, due, overdue, active, paused, processing,
delivered), `PageHeader` (eyebrow + display title), `Stat` (label + tabular value).
Use brand classes: `.tabular` for money/dates, `.eyebrow` for labels, `.rise` for
staggered reveals, `font-display` for headings.

### Shell
- `components/Sidebar.tsx` — nav: Dashboard, Catalog, Orders, Standing Orders,
  Invoices, Team. Active-route highlight via `usePathname()`.
- `components/Topbar.tsx` — current account name + type, active buyer, account
  switcher / sign out (back to picker).
- `app/(portal)/layout.tsx` — `"use client"`; reads `useSession()`, redirects to `/`
  if no account; wraps content in `StoreProvider`; renders Sidebar + Topbar + main.

### Pages
- `app/page.tsx` — **replace scaffold.** Account picker / login: branded hero + cards
  for each account (name, type, netTerms, "X buyers"). Selecting sets session →
  `router.push('/dashboard')`.
- `app/(portal)/dashboard/page.tsx` — greeting (account + buyer), next standing order
  with cadence + next-run date, recent orders (with reorder), outstanding balance
  (sum of due+overdue invoices), quick stats.
- `app/(portal)/catalog/page.tsx` — product grid/list; each row shows **negotiated
  price vs struck-through retail** + savings %. Browse-only (no cart per decision);
  each item links to its most recent order for a quick reorder path.
- `app/(portal)/orders/page.tsx` — order history for this account only; each row has a
  **two-click reorder** (Reorder → confirm). Newly created orders appear at top.
- `app/(portal)/orders/[id]/page.tsx` — order detail (lines at the prices paid,
  totals, linked invoice, buyer); prominent Reorder. Client component using
  `useParams()`.
- `app/(portal)/standing-orders/page.tsx` — recurring schedules, cadence + next run,
  line items, live **pause/resume**.
- `app/(portal)/invoices/page.tsx` — net-terms invoices, status pills, due dates,
  "auto-generated from order #" link, **Pay** action (→ paid). Outstanding total.
- `app/(portal)/team/page.tsx` — buyers under the account with roles + last active;
  reinforces multiple buyers / one account.

## Notes / gotchas
- Hydration: each provider renders a neutral state (or null) until `useEffect`
  reads `localStorage`, to avoid SSR/client mismatch. Pages should handle the brief
  "no data yet" tick.
- Negotiated pricing is per account; reorder and order detail use the unit prices
  stored on the order (what they actually paid), while catalog shows current pricing.
- Copy follows Alaba's style: no em dashes, no emojis, no AI filler, short + direct.

## Verification
1. `npm run build` → clean (no type errors; this is the handoff's gate).
2. `npm run dev` → at `/`, pick an account → lands on dashboard.
3. Walk the 5 promised features:
   - Switch accounts → catalog prices differ (negotiated, not retail).
   - Orders → two-click reorder → new order appears + new invoice auto-created with
     correct net-terms due date.
   - Standing orders → pause/resume persists across refresh.
   - Invoices → pay an overdue invoice → status flips, outstanding total drops.
   - Team → multiple buyers visible under one account.
4. Refresh mid-walkthrough → mutations persist (localStorage).
5. Per handoff step 12: first git commit once build is clean (co-author trailer in
   CLAUDE.md). Will confirm before committing.
