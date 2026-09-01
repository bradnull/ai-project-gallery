export const ARTIFACT_TYPES = ["Web app", "Custom GPT", "Other"] as const;

export type ArtifactType = (typeof ARTIFACT_TYPES)[number];

export type Submission = {
  id: string;
  student_name: string;
  project_name: string;
  project_url: string;
  artifact_type: ArtifactType;
  /** User and job-to-be-done */
  description: string;
  current_workflow: string;
  ai_enabled_workflow: string;
  example_input: string;
  example_output: string;
  evaluation: string;
  human_judgment: string;
  next_version: string;
  /** Stored for evaluator use; not shown on public gallery cards */
  gpt_instructions: string | null;
  ai_feedback: string | null;
  /** Instructor-only; hidden rows are omitted from the public gallery */
  hidden: boolean;
  created_at: string;
};

/** Fields the public gallery/detail UI is allowed to show. */
export type PublicSubmission = Omit<
  Submission,
  "gpt_instructions" | "ai_feedback" | "hidden"
> & {
  has_gpt_instructions: boolean;
};

/** Instructor admin list row. Does not include writeup or GPT instructions. */
export type AdminSubmission = Pick<
  Submission,
  | "id"
  | "student_name"
  | "project_name"
  | "project_url"
  | "artifact_type"
  | "created_at"
  | "hidden"
>;

export type SubmissionInput = {
  student_name: string;
  project_name: string;
  project_url: string;
  artifact_type: ArtifactType | "";
  description: string;
  current_workflow: string;
  ai_enabled_workflow: string;
  example_input: string;
  example_output: string;
  evaluation: string;
  human_judgment: string;
  next_version: string;
  gpt_instructions: string;
};

export type ValidationErrors = Partial<Record<keyof SubmissionInput, string>>;

/**
 * Shape reserved for Version 2 AI evaluation.
 * Not used in Version 1 — kept here so the evaluator can be wired later.
 */
export type EvaluationContext = {
  project_name: string;
  artifact_type: ArtifactType;
  project_url: string;
  description: string;
  current_workflow: string;
  ai_enabled_workflow: string;
  example_input: string;
  example_output: string;
  evaluation: string;
  human_judgment: string;
  next_version: string;
  gpt_instructions: string | null;
};
