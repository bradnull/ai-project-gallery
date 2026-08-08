"use client";

import { useEffect, useState } from "react";
import { ProjectGallery } from "./ProjectGallery";
import { SubmissionForm } from "./SubmissionForm";
import type { PublicSubmission } from "@/lib/types";

export function GalleryApp() {
  const [projects, setProjects] = useState<PublicSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/submissions");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Could not load projects.");
        }
        if (!cancelled) {
          setProjects(data.submissions as PublicSubmission[]);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load projects. Please refresh the page."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleSubmitted(submission: PublicSubmission) {
    setProjects((prev) => [submission, ...prev.filter((p) => p.id !== submission.id)]);
    setError(null);
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <SubmissionForm onSubmitted={handleSubmitted} />
      <ProjectGallery projects={projects} loading={loading} error={error} />
      <footer className="mt-16 border-t border-slate-200/80 pt-6 text-center text-sm text-slate-500">
        MBA AI Seminar · AI Project Gallery
      </footer>
    </div>
  );
}
