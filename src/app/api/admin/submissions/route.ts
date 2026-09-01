import { NextResponse } from "next/server";
import { isAdminConfigured, isAdminSession } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { AdminSubmission } from "@/lib/types";

const ADMIN_COLUMNS =
  "id, student_name, project_name, project_url, artifact_type, created_at, hidden";

async function requireAdmin() {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Admin is not configured. Set ADMIN_SECRET and SUPABASE_SERVICE_ROLE_KEY.",
      },
      { status: 503 }
    );
  }

  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  return null;
}

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("submissions")
      .select(ADMIN_COLUMNS)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Admin fetch submissions:", error.message);
      return NextResponse.json(
        {
          error:
            "Could not load submissions. If you have not already, run supabase/migrate_hidden.sql in the SQL Editor.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ submissions: (data ?? []) as AdminSubmission[] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    console.error("GET /api/admin/submissions:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  let id = "";
  let hidden = false;
  try {
    const body = (await request.json()) as { id?: string; hidden?: boolean };
    id = typeof body.id === "string" ? body.id : "";
    hidden = Boolean(body.hidden);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!id) {
    return NextResponse.json({ error: "Missing submission id." }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("submissions")
      .update({ hidden })
      .eq("id", id)
      .select(ADMIN_COLUMNS)
      .single();

    if (error || !data) {
      console.error("Admin update hidden:", error?.message);
      return NextResponse.json(
        { error: "Could not update visibility. Check that migrate_hidden.sql has been run." },
        { status: 500 }
      );
    }

    return NextResponse.json({ submission: data as AdminSubmission });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    console.error("PATCH /api/admin/submissions:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
