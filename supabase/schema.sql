-- Run once in Supabase: SQL Editor -> New query -> paste -> Run
create table if not exists public.follows (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('team','league','player')),
  ref_id bigint not null,
  created_at timestamptz not null default now(),
  primary key (user_id, kind, ref_id)
);
alter table public.follows enable row level security;
create policy "read own follows" on public.follows for select using (auth.uid() = user_id);
create policy "add own follows" on public.follows for insert with check (auth.uid() = user_id);
create policy "update own follows" on public.follows for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own follows" on public.follows for delete using (auth.uid() = user_id);
