-- SafePin BD database schema
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Then copy Project URL + anon/publishable key into config.js.

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('theft','harassment','accident','suspicious','scam','unsafe','other')),
  title text not null check (char_length(title) between 5 and 90),
  area text not null check (char_length(area) between 2 and 80),
  description text not null check (char_length(description) between 10 and 800),
  lat double precision not null check (lat between 20.5 and 26.7),
  lng double precision not null check (lng between 88 and 92.7),
  severity text not null default 'medium' check (severity in ('low','medium','high')),
  status text not null default 'unverified' check (status in ('unverified','verified','removed')),
  confirms integer not null default 0,
  flags integer not null default 0,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists reports_occurred_idx on public.reports (occurred_at desc);
create index if not exists reports_status_idx on public.reports (status);

alter table public.reports enable row level security;

-- Anyone can read reports that are not removed.
drop policy if exists "public read" on public.reports;
create policy "public read" on public.reports
  for select using (status <> 'removed');

-- Anyone can submit a new unverified report with zero counters.
-- Basic personal-data guard: reject Bangladeshi mobile numbers in the text.
drop policy if exists "public insert" on public.reports;
create policy "public insert" on public.reports
  for insert with check (
    status = 'unverified' and confirms = 0 and flags = 0
    and occurred_at <= now() + interval '1 hour'
    and occurred_at >= now() - interval '90 days'
    and title !~ '(\+?880|0)1[3-9][0-9]{8}'
    and description !~ '(\+?880|0)1[3-9][0-9]{8}'
  );

-- No public update/delete. Moderation is done by the owner in the
-- Supabase table editor (set status to 'verified' or 'removed').

-- "I saw this too" button: +1 confirm, nothing else can change.
create or replace function public.confirm_report(report_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.reports set confirms = confirms + 1
  where id = report_id and status <> 'removed';
$$;

-- "False report" button: +1 flag, auto-hide after 5 flags for owner review.
create or replace function public.flag_report(report_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.reports
  set flags = flags + 1,
      status = case when flags + 1 >= 5 then 'removed' else status end
  where id = report_id and status <> 'removed';
$$;

grant execute on function public.confirm_report(uuid) to anon, authenticated;
grant execute on function public.flag_report(uuid) to anon, authenticated;
