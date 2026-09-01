import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { buildInsertPayload, toPublicSubmission } from "@/lib/submissions";
import type { Submission, SubmissionInput } from "@/lib/types";
import { validateSubmission } from "@/lib/validation";

export async function GET() {
  try {
    const supabase = getSupabase();
    let { data, error } = await supabase
      .from("submissions")
      .select("*")
      .eq("hidden", false)
      .order("created_at", { ascending: false });

    // Gallery keeps working if the hidden-column migration has not been run yet.
    if (error && /hidden/i.test(error.message)) {
      ({ data, error } = await supabase
        .from("submissions")
        .select("*")
        .order("created_at", { ascending: false }));
    }

    if (error) {
      console.error("Failed to fetch submissions:", error.message);
      return NextResponse.json(
        { error: "Could not load projects. Please try again shortly." },
        { status: 500 }
      );
    }

    const submissions = ((data ?? []) as Submission[])
      .filter((row) => !row.hidden)
      .map(toPublicSubmission);
    return NextResponse.json({ submissions });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unexpected server error.";
    console.error("GET /api/submissions:", message);
    return NextResponse.json(
      {
        error:
          "Server is not configured correctly. Check Supabase environment variables.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SubmissionInput;
    const errors = validateSubmission(body);

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: "Validation failed.", errors }, { status: 400 });
    }

    const payload = buildInsertPayload(body);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("submissions")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      console.error("Failed to insert submission:", error.message);
      return NextResponse.json(
        { error: "Could not save your project. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { submission: toPublicSubmission(data as Submission) },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unexpected server error.";
    console.error("POST /api/submissions:", message);
    return NextResponse.json(
      {
        error:
          "Server is not configured correctly. Check Supabase environment variables.",
      },
      { status: 500 }
    );
  }
}

/*
 * VERSION 2 — AI evaluation hook
 * ----------------------------
 * Add something like POST /api/submissions/[id]/evaluate here.
 * That route should:
 *   1. Load the full Submission row (including gpt_instructions)
 *   2. Call toEvaluationContext(row) from @/lib/submissions
 *   3. Send that context to OpenAI with a rubric covering:
 *        - Meaningful outcome
 *        - Solution design
 *        - Evaluation approach
 *        - Suggested next version
 *   4. Store the result in submissions.ai_feedback
 *   5. Power a future "Get AI feedback" button on the detail view
 */
