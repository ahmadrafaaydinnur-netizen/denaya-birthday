-- Starter schema for a future Supabase-backed version.
-- Do not enable public write access to personal content.
create table if not exists public.scrapbook_items (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('memory','ariana','story')),
  title text not null default '',
  caption text not null default '',
  event_date date,
  image_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  welcome_text text not null default '',
  letter_text text not null default '',
  cover_image_path text
);

-- For a public birthday site, prefer public read + authenticated owner writes.
-- Configure Supabase Auth and Storage policies before enabling online uploads.
alter table public.scrapbook_items enable row level security;
alter table public.site_settings enable row level security;

-- No permissive policies are created here intentionally.
-- Add policies tied to an authenticated owner account before publishing.
