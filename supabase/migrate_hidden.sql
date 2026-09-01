-- Hide/show flag for instructor admin.
-- Supabase → SQL Editor → New query → paste and Run

alter table public.submissions
  add column if not exists hidden boolean not null default false;

create index if not exists submissions_hidden_created_at_idx
  on public.submissions (hidden, created_at desc);

drop policy if exists "Anyone can read submissions" on public.submissions;
drop policy if exists "Anyone can read visible submissions" on public.submissions;

create policy "Anyone can read visible submissions"
  on public.submissions
  for select
  to anon, authenticated
  using (hidden = false);
