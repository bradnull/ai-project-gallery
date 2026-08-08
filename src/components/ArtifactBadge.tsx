import type { ArtifactType } from "@/lib/types";

const STYLES: Record<ArtifactType, string> = {
  "Web app": "bg-sky-100 text-sky-900 ring-sky-200",
  "Custom GPT": "bg-teal-100 text-teal-900 ring-teal-200",
  Other: "bg-amber-100 text-amber-900 ring-amber-200",
};

export function ArtifactBadge({ type }: { type: ArtifactType }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold tracking-wide ring-1 ring-inset ${STYLES[type]}`}
    >
      {type}
    </span>
  );
}
