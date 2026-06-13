-- =====================================================================
--  Engineer Recruitment Platform — India → UAE
--  PostgreSQL schema (Supabase) : enums, tables, constraints, RLS, seed
--  Run in Supabase SQL Editor (or `supabase db reset` with this as migration)
-- =====================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------------------
do $$ begin
  create type field_enum as enum ('electrical', 'real_estate', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type status_enum as enum ('applied', 'contacted', 'screening', 'shortlisted', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type event_type_enum as enum ('applied', 'status_changed', 'email_sent', 'email_opened', 'form_completed', 'note');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------
-- TABLES
-- ----------------------------------------------------------------------

-- email_templates -------------------------------------------------------
create table if not exists email_templates (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  subject     text not null,
  body        text not null,         -- supports {{name}} and {{form_link}}
  created_at  timestamptz not null default now()
);

-- jobs ------------------------------------------------------------------
create table if not exists jobs (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  field             field_enum not null,
  min_experience    int not null default 0 check (min_experience >= 0),
  location_pref     text,
  requirements      jsonb not null default '{}'::jsonb,
  email_template_id uuid references email_templates(id) on delete set null,
  created_at        timestamptz not null default now()
);

-- candidates ------------------------------------------------------------
create table if not exists candidates (
  id                   uuid primary key default gen_random_uuid(),
  full_name            text not null,
  email                text not null unique,
  whatsapp             text,
  field                field_enum not null default 'other',
  years_experience     int not null default 0 check (years_experience >= 0),
  current_location     text,
  current_role         text,
  willing_to_relocate  boolean not null default false,
  availability_timeline text,
  resume_url           text,
  source_channel       text default 'direct',
  status               status_enum not null default 'applied',
  consent_given        boolean not null default false,
  consent_version      text,
  consent_at           timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  -- compliance guard: a stored candidate must have consented
  constraint consent_required check (consent_given = true)
);

create index if not exists idx_candidates_field   on candidates (field);
create index if not exists idx_candidates_status  on candidates (status);
create index if not exists idx_candidates_exp     on candidates (years_experience);
create index if not exists idx_candidates_created on candidates (created_at desc);

-- events (activity log) -------------------------------------------------
create table if not exists events (
  id            uuid primary key default gen_random_uuid(),
  candidate_id  uuid not null references candidates(id) on delete cascade,
  job_id        uuid references jobs(id) on delete set null,
  type          event_type_enum not null,
  payload       jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

create index if not exists idx_events_candidate on events (candidate_id, created_at desc);

-- keep updated_at fresh --------------------------------------------------
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end; $$ language plpgsql;

drop trigger if exists trg_candidates_updated on candidates;
create trigger trg_candidates_updated
  before update on candidates
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------
-- ROW LEVEL SECURITY
--   * candidates/jobs/events/templates : admin (authenticated) only.
--   * Public application submit happens through the service-role key in
--     the server API route (/api/applications), which bypasses RLS, so
--     anon clients never touch these tables directly.
-- ----------------------------------------------------------------------
alter table candidates       enable row level security;
alter table jobs             enable row level security;
alter table events           enable row level security;
alter table email_templates  enable row level security;

-- Authenticated (admin) full access
drop policy if exists "admin_all_candidates" on candidates;
create policy "admin_all_candidates" on candidates
  for all to authenticated using (true) with check (true);

drop policy if exists "admin_all_jobs" on jobs;
create policy "admin_all_jobs" on jobs
  for all to authenticated using (true) with check (true);

drop policy if exists "admin_all_events" on events;
create policy "admin_all_events" on events
  for all to authenticated using (true) with check (true);

drop policy if exists "admin_all_templates" on email_templates;
create policy "admin_all_templates" on email_templates
  for all to authenticated using (true) with check (true);

-- ----------------------------------------------------------------------
-- STORAGE : resumes bucket (private). Server upload uses service role.
-- ----------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;

-- =====================================================================
--  SEED DATA
-- =====================================================================

-- Email templates -------------------------------------------------------
insert into email_templates (id, name, subject, body) values
  ('11111111-1111-1111-1111-111111111111',
   'Electrical — UAE Opening',
   'A UAE Electrical Engineering role matched to your profile',
   E'Hi {{name}},\n\nWe reviewed your profile and a UAE-based Electrical Engineering role looks like a strong match.\n\nIf you are still open to relocating, please complete this short form so we can move forward:\n{{form_link}}\n\nBest,\nUAE Talent Team\n\nReply STOP to unsubscribe.'),
  ('22222222-2222-2222-2222-222222222222',
   'Real Estate — UAE Opening',
   'A UAE Real Estate role matched to your profile',
   E'Hi {{name}},\n\nA UAE-based Real Estate opportunity aligns with your experience.\n\nComplete this form to proceed:\n{{form_link}}\n\nBest,\nUAE Talent Team\n\nReply STOP to unsubscribe.')
on conflict (id) do nothing;

-- Jobs ------------------------------------------------------------------
insert into jobs (id, title, field, min_experience, location_pref, requirements, email_template_id) values
  ('aaaaaaa1-0000-0000-0000-000000000001',
   'Senior Electrical Engineer — Dubai', 'electrical', 5, 'Dubai',
   '{"skills":["power systems","AutoCAD"],"license":"preferred"}'::jsonb,
   '11111111-1111-1111-1111-111111111111'),
  ('aaaaaaa2-0000-0000-0000-000000000002',
   'Real Estate Development Manager — Abu Dhabi', 'real_estate', 4, 'Abu Dhabi',
   '{"skills":["project delivery","RERA knowledge"]}'::jsonb,
   '22222222-2222-2222-2222-222222222222')
on conflict (id) do nothing;

-- Candidates (~20, split electrical / real estate) ----------------------
-- All seeded with consent_given = true (consent-first model).
insert into candidates
  (full_name, email, whatsapp, field, years_experience, current_location,
   current_role, willing_to_relocate, availability_timeline, source_channel,
   status, consent_given, consent_version, consent_at)
values
  ('Rahul Sharma',     'rahul.sharma@example.in',   '+919812345601', 'electrical', 7, 'Pune, MH',        'Electrical Design Engineer',  true,  'immediate',  'linkedin', 'applied',     true, 'v1', now() - interval '2 days'),
  ('Priya Nair',       'priya.nair@example.in',     '+919812345602', 'electrical', 4, 'Kochi, KL',       'Power Systems Engineer',      true,  '1 month',    'referral', 'contacted',   true, 'v1', now() - interval '6 days'),
  ('Aman Verma',       'aman.verma@example.in',     '+919812345603', 'electrical', 9, 'Delhi, DL',       'Senior Electrical Engineer',  true,  'immediate',  'linkedin', 'screening',   true, 'v1', now() - interval '9 days'),
  ('Sneha Iyer',       'sneha.iyer@example.in',     '+919812345604', 'electrical', 2, 'Chennai, TN',     'Graduate Engineer',           false, '3 months',   'direct',   'applied',     true, 'v1', now() - interval '1 days'),
  ('Vikram Singh',     'vikram.singh@example.in',   '+919812345605', 'electrical', 12,'Gurugram, HR',    'Lead Electrical Engineer',    true,  '2 months',   'linkedin', 'shortlisted', true, 'v1', now() - interval '14 days'),
  ('Ananya Das',       'ananya.das@example.in',     '+919812345606', 'electrical', 6, 'Kolkata, WB',     'Substation Engineer',         true,  '1 month',    'referral', 'applied',     true, 'v1', now() - interval '3 days'),
  ('Karthik Reddy',    'karthik.reddy@example.in',  '+919812345607', 'electrical', 5, 'Hyderabad, TS',   'Electrical Project Engineer', true,  'immediate',  'linkedin', 'contacted',   true, 'v1', now() - interval '5 days'),
  ('Meera Joshi',      'meera.joshi@example.in',    '+919812345608', 'electrical', 3, 'Ahmedabad, GJ',   'Control Systems Engineer',    true,  '2 months',   'direct',   'applied',     true, 'v1', now() - interval '4 days'),
  ('Rohit Malhotra',   'rohit.malhotra@example.in', '+919812345609', 'electrical', 8, 'Mumbai, MH',      'MEP Engineer',                true,  'immediate',  'linkedin', 'screening',   true, 'v1', now() - interval '11 days'),
  ('Divya Menon',      'divya.menon@example.in',    '+919812345610', 'electrical', 1, 'Bengaluru, KA',   'Junior Electrical Engineer',  false, '6 months',   'direct',   'rejected',    true, 'v1', now() - interval '20 days'),
  ('Arjun Kapoor',     'arjun.kapoor@example.in',   '+919812345611', 'real_estate',6, 'Mumbai, MH',      'Real Estate Project Manager', true,  'immediate',  'linkedin', 'applied',     true, 'v1', now() - interval '2 days'),
  ('Neha Gupta',       'neha.gupta@example.in',     '+919812345612', 'real_estate',4, 'Noida, UP',       'Property Consultant',         true,  '1 month',    'referral', 'contacted',   true, 'v1', now() - interval '7 days'),
  ('Sanjay Patel',     'sanjay.patel@example.in',   '+919812345613', 'real_estate',10,'Surat, GJ',       'Development Manager',         true,  '2 months',   'linkedin', 'shortlisted', true, 'v1', now() - interval '16 days'),
  ('Pooja Rao',        'pooja.rao@example.in',      '+919812345614', 'real_estate',3, 'Bengaluru, KA',   'Sales & Leasing Executive',   true,  'immediate',  'direct',   'applied',     true, 'v1', now() - interval '1 days'),
  ('Imran Khan',       'imran.khan@example.in',     '+919812345615', 'real_estate',7, 'Lucknow, UP',     'Commercial Real Estate Lead', true,  '1 month',    'linkedin', 'screening',   true, 'v1', now() - interval '8 days'),
  ('Kavya Pillai',     'kavya.pillai@example.in',   '+919812345616', 'real_estate',2, 'Thiruvananthapuram, KL','Realty Analyst',        false, '3 months',   'direct',   'applied',     true, 'v1', now() - interval '3 days'),
  ('Deepak Yadav',     'deepak.yadav@example.in',   '+919812345617', 'real_estate',5, 'Jaipur, RJ',      'Site Acquisition Manager',    true,  'immediate',  'referral', 'contacted',   true, 'v1', now() - interval '6 days'),
  ('Ritika Bose',      'ritika.bose@example.in',    '+919812345618', 'real_estate',9, 'Kolkata, WB',     'Head of Leasing',             true,  '2 months',   'linkedin', 'applied',     true, 'v1', now() - interval '5 days'),
  ('Manish Agarwal',   'manish.agarwal@example.in', '+919812345619', 'real_estate',4, 'Indore, MP',      'Real Estate Marketing Mgr',   true,  '1 month',    'direct',   'applied',     true, 'v1', now() - interval '2 days'),
  ('Farah Sheikh',     'farah.sheikh@example.in',   '+919812345620', 'real_estate',6, 'Pune, MH',        'Investment Advisor',          true,  'immediate',  'linkedin', 'shortlisted', true, 'v1', now() - interval '13 days')
on conflict (email) do nothing;

-- Seed an "applied" event per candidate for activity history -----------
insert into events (candidate_id, type, payload, created_at)
select id, 'applied', jsonb_build_object('source', source_channel), created_at
from candidates
on conflict do nothing;
