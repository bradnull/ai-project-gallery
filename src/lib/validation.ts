import { ARTIFACT_TYPES, type SubmissionInput, type ValidationErrors } from "./types";

function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateSubmission(input: SubmissionInput): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!isNonEmpty(input.student_name)) {
    errors.student_name = "Please enter your name.";
  }

  if (!isNonEmpty(input.project_name)) {
    errors.project_name = "Please enter a project name.";
  }

  if (!isNonEmpty(input.project_url)) {
    errors.project_url = "Please enter a project URL.";
  } else if (!isValidUrl(input.project_url)) {
    errors.project_url = "Please enter a valid URL starting with http:// or https://.";
  }

  if (!input.artifact_type || !ARTIFACT_TYPES.includes(input.artifact_type)) {
    errors.artifact_type = "Please select an artifact type.";
  }

  if (!isNonEmpty(input.description)) {
    errors.description = "Please describe the user and job-to-be-done.";
  }

  if (!isNonEmpty(input.current_workflow)) {
    errors.current_workflow = "Please describe the current workflow.";
  }

  if (!isNonEmpty(input.ai_enabled_workflow)) {
    errors.ai_enabled_workflow = "Please describe the AI-enabled workflow.";
  }

  if (!isNonEmpty(input.example_input)) {
    errors.example_input = "Please paste a realistic example input.";
  }

  if (!isNonEmpty(input.example_output)) {
    errors.example_output = "Please paste the example output your tool produced.";
  }

  if (!isNonEmpty(input.evaluation)) {
    errors.evaluation = "Please describe how you evaluated the tool.";
  }

  if (!isNonEmpty(input.human_judgment)) {
    errors.human_judgment = "Please describe human judgment and limitations.";
  }

  if (!isNonEmpty(input.next_version)) {
    errors.next_version = "Please describe ideas for the next version.";
  }

  if (input.artifact_type === "Custom GPT" && !isNonEmpty(input.gpt_instructions)) {
    errors.gpt_instructions = "Please paste your Custom GPT instructions.";
  }

  return errors;
}

export function emptyForm(): SubmissionInput {
  return {
    student_name: "",
    project_name: "",
    project_url: "",
    artifact_type: "",
    description: "",
    current_workflow: "",
    ai_enabled_workflow: "",
    example_input: "",
    example_output: "",
    evaluation: "",
    human_judgment: "",
    next_version: "",
    gpt_instructions: "",
  };
}
