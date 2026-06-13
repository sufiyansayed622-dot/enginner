# UAE Talent — Engineer Recruitment Platform (India → UAE)

A production-grade hackathon prototype: a consent-based recruitment funnel that
sources engineers from India (Electrical & Real Estate) for UAE roles, with an
admin hub, a grounded AI assistant, rules-based matching, and automated outreach.

Built with **Next.js 14 (App Router) · TypeScript · Tailwind · Supabase · Claude**.
Design: **Refero / Chroma-Night** — dense, utilitarian, dark micro-SaaS aesthetic.

---

## Features

| Ref | Feature |
|-----|---------|
| F1  | Single-admin auth (Supabase Auth), middleware-gated `/admin` + `/api` |
| F2  | Public intake form with resume upload + explicit consent |
| F3  | Dense candidate dashboard — filters, status pipeline, slide-out drawer, notes, activity log |
| F4  | Grounded AI assistant (Claude tool-calling over the DB; no hallucinated data) |
| F5  | Rules-based matching engine |
| F6  | Automated templated email outreach (Resend, with simulation fallback) |

---

## Setup

### 1. Install
```bash
cd uae-recruit
npm install
```

### 2. Supabase
1. Create a project at https://supabase.com.
2. In the SQL Editor, paste and run **`supabase/schema.sql`** (creates enums,
   tables, RLS, the `resumes` storage bucket, and ~20 seed candidates).
3. Create the admin user: **Authentication → Users → Add user** (email + password,
   auto-confirm). This is your single admin login.

### 3. Environment
```bash
cp .env.example .env.local
```
Fill in:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project Settings → API)
- `SUPABASE_SERVICE_ROLE_KEY` (same page — **server-only secret**)
- `ANTHROPIC_API_KEY` (for the F4 assistant)
- `RESEND_API_KEY` + `EMAIL_FROM` (optional — without it, email sending is *simulated*)

### 4. Run
```bash
npm run dev
```
- Public funnel: http://localhost:3000
- Admin hub: http://localhost:3000/admin  (redirects to `/login`)

---

## Architecture

```
Ad / Job post / Link ─► /apply (or /) intake form ─► POST /api/applications ─► candidates
                                                            │ resume ─► /api/upload ─► Storage
Admin login ─► /admin ─► dashboard (table, filters, drawer, notes, status)
                       ├─ Assistant  ─► POST /api/chat ─► Claude tool-calling ─► DB (grounded)
                       └─ Match panel ─► /api/jobs/:id/matches ─► /api/jobs/:id/send (email)
```

### Security model
- `/admin/**` and all `/api/**` (except `/api/applications`, `/api/upload`) are gated
  by `src/middleware.ts`.
- Admin DB access goes through the **anon key + RLS** (authenticated-only policies).
- Public intake & uploads use the **service-role key server-side only** — never shipped
  to the browser.
- Consent is required (validated in the API *and* by a DB `CHECK` constraint).

### Grounded chatbot
`/api/chat` runs a Claude tool-use loop with four tools (`query_candidates`,
`get_candidate`, `count_candidates`, `list_recent_applications`). The system prompt
forbids answering data questions from memory — every candidate fact must come from a
tool result, eliminating hallucinated candidates.

---

## Project structure
```
supabase/schema.sql          DDL + RLS + storage + seed
src/middleware.ts            auth gate
src/lib/                     types, supabase clients, matching engine, chat tools
src/app/                     pages (/, /apply, /login, /admin) + API routes
src/components/              IntakeForm, Dashboard, CandidateTable, CandidateDrawer,
                             ChatPane, MatchPanel, Filters, ui primitives
```

## Compliance note
This platform is **consent-first**: no scraping. Candidate data enters only through
opt-in forms, aligned with India's DPDP Act 2023 and UAE PDPL. Emails include an
unsubscribe line.
