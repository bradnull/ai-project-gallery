"use client";

import { FormEvent, type ReactNode, useState } from "react";
import { ARTIFACT_TYPES, type PublicSubmission, type SubmissionInput, type ValidationErrors } from "@/lib/types";
import { emptyForm, validateSubmission } from "@/lib/validation";

type Props = {
  onSubmitted: (submission: PublicSubmission) => void;
};

function urlHelper(artifactType: SubmissionInput["artifact_type"]) {
  if (artifactType === "Custom GPT") {
    return 'In the GPT editor, set sharing to "Anyone with the link" and paste the share URL here.';
  }
  if (artifactType === "Other") {
    return "Submit a shareable URL where someone can access or evaluate the project.";
  }
  return "Submit a public URL that another student can open and try.";
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-sm text-rose-600">{message}</p>;
}

function Helper({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{children}</p>;
}

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-900 shadow-sm outline-none ring-teal-600/0 transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15";
const labelClass = "block text-sm font-semibold text-slate-800";

export function SubmissionForm({ onSubmitted }: Props) {
  const [form, setForm] = useState<SubmissionInput>(emptyForm);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  function updateField<K extends keyof SubmissionInput>(key: K, value: SubmissionInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setSuccess(null);
    setServerError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;

    setSuccess(null);
    setServerError(null);

    const validationErrors = validateSubmission(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        if (data.errors) setErrors(data.errors);
        setServerError(data.error || "Something went wrong. Please try again.");
        return;
      }

      onSubmitted(data.submission as PublicSubmission);
      setForm(emptyForm());
      setErrors({});
      setSuccess("Thanks! Your project was added to the gallery.");
    } catch {
      setServerError("Network error. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="submit-heading">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-teal-800">
          AI Project Gallery
        </p>
        <h1
          id="submit-heading"
          className="mt-2 font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl"
        >
          Share Your AI Project
        </h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-slate-600">
          Submit your project link and the short writeup from the assignment so
          classmates and the instructor can understand, try, and learn from it.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm sm:p-8"
        noValidate
      >
        {success && (
          <div
            className="mb-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-teal-900"
            role="status"
          >
            {success}
          </div>
        )}

        {serverError && (
          <div
            className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800"
            role="alert"
          >
            {serverError}
          </div>
        )}

        <div className="grid gap-5">
          <div>
            <label htmlFor="student_name" className={labelClass}>
              Your name
            </label>
            <input
              id="student_name"
              name="student_name"
              type="text"
              autoComplete="name"
              value={form.student_name}
              onChange={(e) => updateField("student_name", e.target.value)}
              className={inputClass}
              disabled={submitting}
            />
            <FieldError message={errors.student_name} />
          </div>

          <div>
            <label htmlFor="project_name" className={labelClass}>
              Project name
            </label>
            <input
              id="project_name"
              name="project_name"
              type="text"
              value={form.project_name}
              onChange={(e) => updateField("project_name", e.target.value)}
              className={inputClass}
              disabled={submitting}
            />
            <FieldError message={errors.project_name} />
          </div>

          <div>
            <label htmlFor="project_url" className={labelClass}>
              Project URL
            </label>
            <input
              id="project_url"
              name="project_url"
              type="url"
              placeholder="https://"
              value={form.project_url}
              onChange={(e) => updateField("project_url", e.target.value)}
              className={inputClass}
              disabled={submitting}
            />
            <Helper>{urlHelper(form.artifact_type)}</Helper>
            <FieldError message={errors.project_url} />
          </div>

          <div>
            <label htmlFor="artifact_type" className={labelClass}>
              Artifact type
            </label>
            <select
              id="artifact_type"
              name="artifact_type"
              value={form.artifact_type}
              onChange={(e) =>
                updateField(
                  "artifact_type",
                  e.target.value as SubmissionInput["artifact_type"]
                )
              }
              className={inputClass}
              disabled={submitting}
            >
              <option value="">Select a type…</option>
              {ARTIFACT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <FieldError message={errors.artifact_type} />
          </div>

          <div className="border-t border-slate-100 pt-5">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Project writeup
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Answer each prompt from the assignment. Short paragraphs are fine.
            </p>
          </div>

          <div>
            <label htmlFor="description" className={labelClass}>
              User and job-to-be-done
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              className={inputClass}
              disabled={submitting}
            />
            <Helper>
              Who is the tool for, and what meaningful task does it help them
              complete?
            </Helper>
            <FieldError message={errors.description} />
          </div>

          <div>
            <label htmlFor="current_workflow" className={labelClass}>
              Current workflow
            </label>
            <textarea
              id="current_workflow"
              name="current_workflow"
              rows={4}
              value={form.current_workflow}
              onChange={(e) => updateField("current_workflow", e.target.value)}
              className={inputClass}
              disabled={submitting}
            />
            <Helper>
              How is this task done today? What is slow, difficult,
              inconsistent, expensive, or newly possible with AI?
            </Helper>
            <FieldError message={errors.current_workflow} />
          </div>

          <div>
            <label htmlFor="ai_enabled_workflow" className={labelClass}>
              AI-enabled workflow
            </label>
            <textarea
              id="ai_enabled_workflow"
              name="ai_enabled_workflow"
              rows={4}
              value={form.ai_enabled_workflow}
              onChange={(e) => updateField("ai_enabled_workflow", e.target.value)}
              className={inputClass}
              disabled={submitting}
            />
            <Helper>
              What does your tool do? What are the inputs, steps, outputs, and
              user interactions?
            </Helper>
            <FieldError message={errors.ai_enabled_workflow} />
          </div>

          <fieldset className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
            <legend className="px-1 font-display text-lg font-semibold text-slate-900">
              Example run
            </legend>
            <Helper>
              Provide a realistic input and the output your tool produces.
            </Helper>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="example_input" className={labelClass}>
                  Example input
                </label>
                <textarea
                  id="example_input"
                  name="example_input"
                  rows={4}
                  value={form.example_input}
                  onChange={(e) => updateField("example_input", e.target.value)}
                  className={inputClass}
                  disabled={submitting}
                />
                <FieldError message={errors.example_input} />
              </div>

              <div>
                <label htmlFor="example_output" className={labelClass}>
                  Example output
                </label>
                <textarea
                  id="example_output"
                  name="example_output"
                  rows={6}
                  value={form.example_output}
                  onChange={(e) => updateField("example_output", e.target.value)}
                  className={inputClass}
                  disabled={submitting}
                />
                <FieldError message={errors.example_output} />
              </div>
            </div>
          </fieldset>

          <div>
            <label htmlFor="evaluation" className={labelClass}>
              Evaluation
            </label>
            <textarea
              id="evaluation"
              name="evaluation"
              rows={4}
              value={form.evaluation}
              onChange={(e) => updateField("evaluation", e.target.value)}
              className={inputClass}
              disabled={submitting}
            />
            <Helper>
              How did you assess whether the tool was useful? This could include
              a rubric, before/after comparison, human review, test cases, or
              comparison against an existing workflow.
            </Helper>
            <FieldError message={errors.evaluation} />
          </div>

          <div>
            <label htmlFor="human_judgment" className={labelClass}>
              Human judgment and limitations
            </label>
            <textarea
              id="human_judgment"
              name="human_judgment"
              rows={4}
              value={form.human_judgment}
              onChange={(e) => updateField("human_judgment", e.target.value)}
              className={inputClass}
              disabled={submitting}
            />
            <Helper>
              Where should the human remain involved? What are the risks,
              failure modes, or situations where the tool should not be trusted?
            </Helper>
            <FieldError message={errors.human_judgment} />
          </div>

          <div>
            <label htmlFor="next_version" className={labelClass}>
              Next version
            </label>
            <textarea
              id="next_version"
              name="next_version"
              rows={4}
              value={form.next_version}
              onChange={(e) => updateField("next_version", e.target.value)}
              className={inputClass}
              disabled={submitting}
            />
            <Helper>
              How could the tool improve over time with better data, feedback,
              integrations, workflow design, or agentic behavior?
            </Helper>
            <FieldError message={errors.next_version} />
          </div>

          {form.artifact_type === "Custom GPT" && (
            <fieldset className="rounded-2xl border border-teal-100 bg-teal-50/40 p-5">
              <legend className="px-1 font-display text-lg font-semibold text-slate-900">
                Custom GPT details
              </legend>
              <div className="mt-3">
                <label htmlFor="gpt_instructions" className={labelClass}>
                  GPT Instructions
                </label>
                <textarea
                  id="gpt_instructions"
                  name="gpt_instructions"
                  rows={8}
                  value={form.gpt_instructions}
                  onChange={(e) => updateField("gpt_instructions", e.target.value)}
                  className={inputClass}
                  disabled={submitting}
                />
                <Helper>
                  Copy and paste the Instructions from your Custom GPT
                  configuration. Stored for evaluation; not shown on the public
                  gallery card.
                </Helper>
                <FieldError message={errors.gpt_instructions} />
              </div>
            </fieldset>
          )}
        </div>

        <div className="mt-8">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-teal-700/60 sm:w-auto"
          >
            {submitting ? "Submitting…" : "Submit project"}
          </button>
        </div>
      </form>
    </section>
  );
}
