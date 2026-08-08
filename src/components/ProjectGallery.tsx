"use client";

import { useState } from "react";
import { ProjectCard } from "./ProjectCard";
import { ProjectDetailModal } from "./ProjectDetailModal";
import type { PublicSubmission } from "@/lib/types";

type Props = {
  projects: PublicSubmission[];
  loading: boolean;
  error: string | null;
};

export function ProjectGallery({ projects, loading, error }: Props) {
  const [selected, setSelected] = useState<PublicSubmission | null>(null);

  return (
    <section className="mt-14" aria-labelledby="gallery-heading">
      <div className="mb-6">
        <h2
          id="gallery-heading"
          className="font-display text-3xl font-semibold tracking-tight text-slate-900"
        >
          Class Projects
        </h2>
        <p className="mt-2 text-slate-600">
          Browse what classmates built, then open a project to try it yourself.
        </p>
      </div>

      {loading && (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-10 text-center text-slate-500">
          Loading projects…
        </p>
      )}

      {!loading && error && (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-4 text-rose-800">
          {error}
        </p>
      )}

      {!loading && !error && projects.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-10 text-center text-slate-500">
          No projects submitted yet. Be the first!
        </p>
      )}

      {!loading && !error && projects.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={setSelected}
            />
          ))}
        </div>
      )}

      {selected && (
        <ProjectDetailModal project={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
