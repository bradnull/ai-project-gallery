"use client";

import { useEffect, type ReactNode } from "react";
import { ArtifactBadge } from "./ArtifactBadge";
import type { PublicSubmission } from "@/lib/types";

type Props = {
  project: PublicSubmission;
  onClose: () => void;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </h3>
      <div className="mt-2 whitespace-pre-wrap text-slate-700 leading-relaxed">
        {children}
      </div>
    </div>
  );
}

export function ProjectDetailModal({ project, onClose }: Props) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-6 py-5">
          <div>
            <div className="mb-2">
              <ArtifactBadge type={project.artifact_type} />
            </div>
            <h2
              id="project-detail-title"
              className="font-display text-2xl font-semibold text-slate-900"
            >
              {project.project_name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              by {project.student_name} · {formatDate(project.created_at)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Close"
          >
            Close
          </button>
        </div>

        <div className="space-y-6 px-6 py-6">
          <Section title="User and job-to-be-done">{project.description}</Section>
          <Section title="Current workflow">{project.current_workflow}</Section>
          <Section title="AI-enabled workflow">{project.ai_enabled_workflow}</Section>

          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Example run
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-600">Input</p>
                <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 ring-1 ring-slate-200">
                  {project.example_input}
                </pre>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-600">Output</p>
                <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 ring-1 ring-slate-200">
                  {project.example_output}
                </pre>
              </div>
            </div>
          </div>

          <Section title="Evaluation">{project.evaluation}</Section>
          <Section title="Human judgment and limitations">
            {project.human_judgment}
          </Section>
          <Section title="Next version">{project.next_version}</Section>

          {/* Version 2: place a "Get AI feedback" button here. */}

          <a
            href={project.project_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 sm:w-auto"
          >
            Try project
          </a>
        </div>
      </div>
    </div>
  );
}
