create table if not exists public.content_collections (
  name text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.content_collections enable row level security;
revoke all on table public.content_collections from public, anon, authenticated;
grant select on table public.content_collections to anon, authenticated;
grant all on table public.content_collections to service_role;

drop policy if exists "Public can read content collections"
  on public.content_collections;
create policy "Public can read content collections"
  on public.content_collections
  for select
  to anon, authenticated
  using (true);

create table if not exists public.admin_sessions (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.admin_sessions enable row level security;
revoke all on table public.admin_sessions from public, anon, authenticated;
grant all on table public.admin_sessions to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lawwing-public',
  'lawwing-public',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read Law Wing images"
  on storage.objects;
create policy "Public can read Law Wing images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'lawwing-public');
