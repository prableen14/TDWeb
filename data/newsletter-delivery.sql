-- Run once in Supabase SQL Editor.
create table if not exists public.newsletter_deliveries (
 id uuid primary key default gen_random_uuid(),
 subscriber_id uuid not null references public.newsletter_subscribers(id) on delete cascade,
 campaign_key text not null,
 status text not null default 'reserved' check(status in ('reserved','accepted','failed','unknown','skipped')),
 provider_message_id text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(subscriber_id,campaign_key)
);
alter table public.newsletter_deliveries enable row level security;
revoke all on public.newsletter_deliveries from public,anon,authenticated;
grant select,insert,update,delete on public.newsletter_deliveries to service_role;
create index if not exists newsletter_deliveries_campaign_idx on public.newsletter_deliveries(campaign_key,status);
