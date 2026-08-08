"use client";

import { ArtifactBadge } from "./ArtifactBadge";
import type { PublicSubmission } from "@/lib/types";

type Props = {
  project: PublicSubmission;
  onSelect: (project: PublicSubmission) => void;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function ProjectCard({ project, onSelect }: Props) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-300 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect(project)}
        className="flex flex-1 flex-col text-left"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <ArtifactBadge type={project.artifact_type} />
          <time className="shrink-0 text-xs text-slate-400" dateTime={project.created_at}>
            {formatDate(project.created_at)}
          </time>
        </div>
        <h3 className="font-display text-xl font-semibold text-slate-900">
          {project.project_name}
        </h3>
        <p className="mt-1 text-sm text-slate-500">{project.student_name}</p>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {project.description || project.ai_enabled_workflow}
        </p>
      </button>

      <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
        <a
          href={project.project_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
          onClick={(event) => event.stopPropagation()}
        >
          Try project
        </a>
        <button
          type="button"
          onClick={() => onSelect(project)}
          className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        >
          Details
        </button>
      </div>
    </article>
  );
}
