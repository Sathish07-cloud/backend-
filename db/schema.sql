-- Supabase PostgreSQL schema for PulseWork backend
-- Run this SQL in your Supabase project's SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password text not null,
  status boolean not null default true,
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  priority text not null default 'low' check (priority in ('low', 'medium', 'high')),
  status text not null default 'pending' check (status in ('pending', 'in-progress', 'completed')),
  assigned_to uuid not null references public.users(id) on delete cascade,
  assigned_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists idx_tasks_assigned_to on public.tasks(assigned_to);
create index if not exists idx_tasks_assigned_by on public.tasks(assigned_by);
create index if not exists idx_tasks_status on public.tasks(status);
create index if not exists idx_tasks_created_at on public.tasks(created_at desc);

grant usage on schema public to service_role;
grant all privileges on table public.users to service_role;
grant all privileges on table public.tasks to service_role;

-- Seed default admin user (compatible with Node bcrypt.compare)
insert into public.users (email, name, password, role, status)
values (
  'admin@example.com',
  'Admin',
  crypt('ChangeThisPassword123', gen_salt('bf', 10)),
  'admin',
  true
)
on conflict (email) do nothing;
