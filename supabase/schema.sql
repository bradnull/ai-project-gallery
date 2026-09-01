-- AI Project Gallery — submissions table
-- Run this in the Supabase SQL Editor (Project → SQL → New query)
-- If you already created the older table, run migrate_assignment_fields.sql instead.

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  project_name text not null,
  project_url text not null,
  artifact_type text not null check (artifact_type in ('Web app', 'Custom GPT', 'Other')),

  -- Assignment writeup fields
  description text not null,              -- User and job-to-be-done
  current_workflow text not null,
  ai_enabled_workflow text not null,
  example_input text not null,
  example_output text not null,
  evaluation text not null,
  human_judgment text not null,
  next_version text not null,

  -- Custom GPT only (null for other artifact types); hidden from public gallery
  gpt_instructions text,

  -- Reserved for Version 2 AI evaluation
  ai_feedback text,

  -- Instructor-only; public gallery omits hidden rows
  hidden boolean not null default false,

  created_at timestamptz not null default now()
);

create index if not exists submissions_created_at_idx
  on public.submissions (created_at desc);

create index if not exists submissions_hidden_created_at_idx
  on public.submissions (hidden, created_at desc);

alter table public.submissions enable row level security;

create policy "Anyone can read visible submissions"
  on public.submissions
  for select
  to anon, authenticated
  using (hidden = false);

create policy "Anyone can insert submissions"
  on public.submissions
  for insert
  to anon, authenticated
  with check (true);
