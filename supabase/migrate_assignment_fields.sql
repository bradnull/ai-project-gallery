-- Run this if you already created the submissions table from the earlier schema.
-- Supabase → SQL Editor → New query → paste and Run

alter table public.submissions
  add column if not exists current_workflow text,
  add column if not exists ai_enabled_workflow text,
  add column if not exists evaluation text,
  add column if not exists human_judgment text,
  add column if not exists next_version text;

-- Make example run required going forward (safe if table is empty / test rows only)
update public.submissions set example_input = coalesce(example_input, '') where example_input is null;
update public.submissions set example_output = coalesce(example_output, '') where example_output is null;
update public.submissions set current_workflow = coalesce(current_workflow, '') where current_workflow is null;
update public.submissions set ai_enabled_workflow = coalesce(ai_enabled_workflow, '') where ai_enabled_workflow is null;
update public.submissions set evaluation = coalesce(evaluation, '') where evaluation is null;
update public.submissions set human_judgment = coalesce(human_judgment, '') where human_judgment is null;
update public.submissions set next_version = coalesce(next_version, '') where next_version is null;

alter table public.submissions
  alter column current_workflow set not null,
  alter column ai_enabled_workflow set not null,
  alter column evaluation set not null,
  alter column human_judgment set not null,
  alter column next_version set not null,
  alter column example_input set not null,
  alter column example_output set not null;
