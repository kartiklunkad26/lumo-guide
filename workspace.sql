-- Run once in a dedicated Supabase project. Only the server uses these tables.
begin;
create table public.lumo_users (
  id bigint primary key,
  created_at timestamptz not null default now()
);
create table public.lumo_sessions (
  digest text primary key,
  owner bigint not null references public.lumo_users on delete cascade,
  encrypted text not null,
  expires_at timestamptz not null
);
create index lumo_expiry on public.lumo_sessions(expires_at);
create table public.lumo_projects (
  owner bigint primary key references public.lumo_users on delete cascade,
  installation bigint not null,
  repository bigint not null,
  branch text not null check (length(branch) between 1 and 255)
);
alter table public.lumo_users enable row level security;
alter table public.lumo_sessions enable row level security;
alter table public.lumo_projects enable row level security;
revoke all on public.lumo_users, public.lumo_sessions, public.lumo_projects from public, anon, authenticated;
grant select,insert,update,delete on public.lumo_users, public.lumo_sessions, public.lumo_projects to service_role;
commit;
