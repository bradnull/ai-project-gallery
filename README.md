# AI Project Gallery

A simple web app for an MBA AI seminar. Students submit links to the AI-enabled projects they built; classmates and the instructor browse a shared gallery and open each project.

Version 1 focuses on submission, persistent storage, and browsing. AI evaluation is intentionally not included yet.

## What this app does

1. Students fill out a form with name, project name, URL, artifact type, and the assignment writeup sections.
2. Writeup fields: user/job-to-be-done, current workflow, AI-enabled workflow, example run, evaluation, human judgment/limitations, and next version.
3. Custom GPT submissions also collect GPT Instructions (stored for evaluation, hidden from public cards).
4. Submissions are stored in Supabase.
5. A class gallery shows newest projects first, with a **Try project** button and a detail view for the full writeup.

## Important files

| Path | Purpose |
| --- | --- |
| `src/app/page.tsx` | Home page entry |
| `src/components/GalleryApp.tsx` | Loads submissions and wires form + gallery |
| `src/components/SubmissionForm.tsx` | Submission form with conditional fields |
| `src/components/ProjectGallery.tsx` | Gallery list + empty/loading states |
| `src/components/ProjectCard.tsx` | Public project card |
| `src/components/ProjectDetailModal.tsx` | Detail modal (hides GPT instructions) |
| `src/app/api/submissions/route.ts` | Create/list API + Version 2 evaluation notes |
| `src/lib/types.ts` | Shared types, including evaluation context shape |
| `src/lib/validation.ts` | Client/server validation rules |
| `src/lib/submissions.ts` | Insert payload + public/evaluation mappers |
| `src/lib/supabase.ts` | Supabase clients (public + admin) |
| `src/app/admin/page.tsx` | Instructor-only hide/show page |
| `supabase/schema.sql` | Database table + RLS policies |
| `supabase/migrate_hidden.sql` | Adds the `hidden` column on an existing table |
| `.env.example` | Environment variable template |

## 1. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** → **New query**.
3. Paste and run everything in `supabase/schema.sql`.
   - If you already ran the older schema, run `supabase/migrate_assignment_fields.sql` instead.
   - If the table already exists and you are adding hide/show, run `supabase/migrate_hidden.sql`.
4. Copy your credentials:
   - **Project URL** from **Connect** (or **Project Settings → Data API**)
   - **Publishable key** from **Project Settings → API Keys**  
     (or the legacy `anon` / public key on the Legacy API Keys tab)  
     Do **not** put the Secret / `service_role` key in `NEXT_PUBLIC_*` variables. That key is only for `SUPABASE_SERVICE_ROLE_KEY` (instructor admin).

## 2. Environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

Required variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
ADMIN_SECRET=pick-a-strong-password
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key
```

Never commit `.env.local` or hard-code credentials.

`ADMIN_SECRET` is the password for `/admin`. `SUPABASE_SERVICE_ROLE_KEY` is the **secret** `service_role` key from **Project Settings → API Keys**. Do not use it in `NEXT_PUBLIC_*` variables.

## 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 4. Deploy on Vercel (simplest public option)

1. Push this repo to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. Add the environment variables in the Vercel project settings (public keys plus `ADMIN_SECRET` and `SUPABASE_SERVICE_ROLE_KEY`).
4. Deploy.

Vercel will build the Next.js app. Students can then use the public URL to submit and browse projects.

## Hide a project (instructor only)

There is no public hide button. Use the admin page:

1. Run `supabase/migrate_hidden.sql` in the Supabase SQL Editor (once).
2. Set `ADMIN_SECRET` and `SUPABASE_SERVICE_ROLE_KEY` locally and in Vercel, then redeploy.
3. Open `/admin` on the deployed site (for example `https://your-app.vercel.app/admin`).
4. Sign in with `ADMIN_SECRET`, search for the student, and click **Hide from gallery**.

Hidden rows stay in Supabase. **Show in gallery** puts them back. The public list only returns projects where `hidden` is false.

## Version 2: where AI evaluation goes

Do not implement this yet. When ready:

1. Add an OpenAI API key as a **server-only** env var (for example `OPENAI_API_KEY`).
2. Create an API route such as `src/app/api/submissions/[id]/evaluate/route.ts`.
3. Load the full submission row (including `gpt_instructions`).
4. Use `toEvaluationContext()` from `src/lib/submissions.ts`.
5. Ask the model to review:
   - Meaningful outcome
   - Solution design
   - Evaluation approach
   - Suggested next version
6. Save the result into `submissions.ai_feedback`.
7. Add a **Get AI feedback** button in `ProjectDetailModal.tsx` (a comment marks the spot).

There is also a short comment block at the bottom of `src/app/api/submissions/route.ts`.

## Notes

- No login is required in Version 1.
- GPT Instructions are stored for instructors/evaluators, not shown on gallery cards.
- Ask students not to paste confidential or proprietary material.
