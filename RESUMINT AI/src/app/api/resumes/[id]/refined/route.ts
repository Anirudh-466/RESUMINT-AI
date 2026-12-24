import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-auth";
import { updateRefinedPayloadSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  const { data: resume } = await auth.supabase
    .from("resumes")
    .select("id")
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .single();

  if (!resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  let body;
  try {
    body = updateRefinedPayloadSchema.parse(await request.json());
  } catch {
    return NextResponse.json(
      { error: "Invalid resume update payload." },
      { status: 400 }
    );
  }

  const updateFields: Record<string, unknown> = {
    pdf_file_path: null,
    docx_file_path: null,
  };
  if (body.refinedContent !== undefined) {
    updateFields.refined_content = body.refinedContent;
  }
  if (body.selectedTemplate !== undefined) {
    updateFields.selected_template = body.selectedTemplate;
  }

  const { data: updated, error } = await auth.supabase
    .from("refined_resumes")
    .update(updateFields)
    .eq("resume_id", id)
    .select()
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: "Failed to save changes to the refined resume." },
      { status: 500 }
    );
  }

  if (body.markCompleted) {
    await auth.supabase
      .from("resumes")
      .update({ processing_status: "completed" })
      .eq("id", id)
      .eq("user_id", auth.user.id);
  }

  return NextResponse.json({ refined: updated });
}
