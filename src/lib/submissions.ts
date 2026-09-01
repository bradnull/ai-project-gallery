import type { EvaluationContext, PublicSubmission, Submission, SubmissionInput } from "./types";

/** Strip evaluator-only fields before sending data to the browser gallery. */
export function toPublicSubmission(row: Submission): PublicSubmission {
  const {
    gpt_instructions,
    ai_feedback: _aiFeedback,
    hidden: _hidden,
    ...rest
  } = row;
  return {
    ...rest,
    has_gpt_instructions: Boolean(gpt_instructions && gpt_instructions.trim()),
  };
}

export function buildInsertPayload(input: SubmissionInput) {
  const isGpt = input.artifact_type === "Custom GPT";

  return {
    student_name: input.student_name.trim(),
    project_name: input.project_name.trim(),
    project_url: input.project_url.trim(),
    artifact_type: input.artifact_type,
    description: input.description.trim(),
    current_workflow: input.current_workflow.trim(),
    ai_enabled_workflow: input.ai_enabled_workflow.trim(),
    example_input: input.example_input.trim(),
    example_output: input.example_output.trim(),
    evaluation: input.evaluation.trim(),
    human_judgment: input.human_judgment.trim(),
    next_version: input.next_version.trim(),
    gpt_instructions: isGpt ? input.gpt_instructions.trim() : null,
  };
}

/**
 * Version 2 hook: build the payload an AI evaluator would need.
 * Call this from a future API route that invokes OpenAI.
 */
export function toEvaluationContext(row: Submission): EvaluationContext {
  return {
    project_name: row.project_name,
    artifact_type: row.artifact_type,
    project_url: row.project_url,
    description: row.description,
    current_workflow: row.current_workflow,
    ai_enabled_workflow: row.ai_enabled_workflow,
    example_input: row.example_input,
    example_output: row.example_output,
    evaluation: row.evaluation,
    human_judgment: row.human_judgment,
    next_version: row.next_version,
    gpt_instructions: row.gpt_instructions,
  };
}
