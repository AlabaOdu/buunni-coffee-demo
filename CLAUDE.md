@AGENTS.md

# Buunni Wholesale Portal — Demo Build (HANDOFF)

This is a **sales demo** Alaba is building for a warm lead. Read this whole file before continuing — it carries context from the chat where the build started.

## Why this exists (the deal)

- **Lead:** Elias, owner of **Buunni Coffee** (elias@buunnicoffee.com). Four Upper Manhattan cafes + a Hunts Point roastery and education space, Ethiopian coffee culture.
- **Campaign:** Came from Alaba's corporate-catering cold outreach. Elias replied warmly ("I would like to learn more") on 2026-06-11.
- **What Alaba promised in the follow-up email:** a short, real walkthrough/demo of a **Buunni wholesale B2B portal** so Elias reacts to something live, not a description. This repo IS that demo.
- **Positioning:** Retail side (Shopify storefront, checkout, subscriptions) is fine and untouched. The opening is **wholesale**, which today runs on inquiry form → email → phone → manual quoting → manual invoicing, repeated weekly per account. The portal makes wholesale feel as effortless as retail.
- **Competitive framing used in the email:** Shopify B2B exists only on Plus (~$2,300/mo) and is a generic bolt-on. A focused custom portal is the leaner path that bends to Buunni's process.

## The demo MUST showcase these promised features (the checklist)

1. **Per-account login** → each account logs in and sees its own **negotiated wholesale pricing**, not retail prices.
2. **Two-click reorder** from a past order (no email thread).
3. **Standing orders** that repeat on a schedule (weekly/biweekly) with no manual touch.
4. **Net-terms billing** with **auto-generated invoices** (e.g. Net 15/Net 30).
5. **Order history per business** + **multiple buyers under one account**.

Overall feel target: wholesale ops that feel effortless; the buyer "logs in, sees their pricing, reorders in the time it takes to finish a shift handover."

## Build decisions (locked, do not re-litigate)

- **Fully mocked.** No real Supabase/Stripe/auth. Seeded mock data + simulated login (pick an account). Must be clickable and deployable to Vercel like bookflow-omega and hector-kitchen-demo. Structure it so it *could* later swap to real Supabase/Stripe.
- **Stack:** Next.js 16 (App Router) + TypeScript + Tailwind v4 + next/font. React 19. NOTE: Next 16 has breaking changes vs training data — check `node_modules/next/dist/docs/` when unsure (see AGENTS.md).
- **Location:** this repo, `~/Codes/buunni-wholesale-demo`, its own git repo (already `git init`'d by create-next-app; no commits yet).

## Aesthetic direction (locked)

Warm editorial, Ethiopian coffee heritage. Light, NOT dark.
- **Palette** (already in `app/globals.css` `@theme`): cream `#f4ecdd` page, paper `#fbf7ee` cards, espresso `#271a10` ink, bark `#4a3726`, clay/terracotta accent `#bc5239` (primary) / `#9c3f29`, olive `#66724f`, gold `#c8964a`, line `#e4d7c0`. Subtle SVG paper-grain on body.
- **Type** (already wired in `app/layout.tsx`): display = **Fraunces** (`font-display`), UI = **Hanken Grotesk** (default sans), data/prices/invoices = **JetBrains Mono** (use `.tabular` class for ledger numbers, `.eyebrow` for uppercase labels).
- `.rise` keyframe exists for staggered page-load reveals.

## Alaba's writing style (for any copy in the UI)

No em dashes or hyphens as sentence breaks. No emojis. No AI filler ("leverage", "delve", "seamless", "hope this finds you well"). Confident, direct, human, short.

## STATUS — what's done

- [x] Next.js 16 + TS + Tailwind v4 scaffolded.
- [x] `app/globals.css` — full Buunni brand system (colors, fonts, grain, `.tabular`/`.eyebrow`/`.rise`).
- [x] `app/layout.tsx` — Fraunces + Hanken Grotesk + JetBrains Mono wired; metadata set; wraps children in `<SessionProvider>`.

## STATUS — what's LEFT (build in this order)

1. **`lib/session.tsx`** — client `SessionProvider` + `useSession()` hook. Stores the selected account id in localStorage. (layout.tsx already imports `SessionProvider` from `@/lib/session`, so this must exist before the app runs.)
2. **`lib/data.ts`** — mock data: accounts (e.g. Sweetleaf, Variety Coffee, a grocer), each with negotiated pricing + Net terms; products (Buunni beans: Yirgacheffe, Sidamo, Harrar, espresso blends, decaf) with retail price + per-account wholesale price; past orders per account; standing orders; invoices (paid/due/overdue); buyers/team per account.
3. **UI primitives** under `components/ui/` — Button, Card, Badge/StatusPill, etc. (lightweight, no external UI lib needed).
4. **App shell** — `components/Sidebar.tsx` + topbar; `app/(portal)/layout.tsx` that reads session and redirects to `/` if no account selected.
5. **`app/page.tsx`** — login / account picker (replaces default scaffold page). Pick an account → sets session → go to dashboard.
6. **`app/(portal)/dashboard/page.tsx`** — overview: greeting, next standing order, recent orders, quick reorder, outstanding balance.
7. **`app/(portal)/catalog/page.tsx`** — products with **per-account negotiated price** shown vs retail (retail struck through). Add to order.
8. **`app/(portal)/orders/page.tsx`** + **`orders/[id]/page.tsx`** — order history (this business only) with **two-click reorder**.
9. **`app/(portal)/standing-orders/page.tsx`** — recurring schedules, weekly/biweekly, pause/edit.
10. **`app/(portal)/invoices/page.tsx`** — net-terms invoices, auto-generated, status pills, due dates.
11. **`app/(portal)/team/page.tsx`** — multiple buyers under one account, roles.
12. **Verify:** `npm run build` clean, then first git commit.

## Run

`npm run dev` (http://localhost:3000). Demo entry is the account picker at `/`.

## Co-author for commits

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
