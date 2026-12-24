import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-auth";
import { EXPORTED_BUCKET, ORIGINAL_BUCKET } from "@/lib/constants";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  const { data: resume, error: resumeErr } = await auth.supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .single();

  if (resumeErr || !resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  const [{ data: analysis }, { data: refined }] = await Promise.all([
    auth.supabase
      .from("resume_analysis")
      .select("*")
      .eq("resume_id", id)
      .maybeSingle(),
    auth.supabase
      .from("refined_resumes")
      .select("*")
      .eq("resume_id", id)
      .maybeSingle(),
  ]);

  return NextResponse.json({
    resume,
    analysis: analysis || null,
    refined: refined || null,
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  const { data: resume, error: fetchErr } = await auth.supabase
    .from("resumes")
    .select("id, original_file_path")
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .single();

  if (fetchErr || !resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  const { data: refined } = await auth.supabase
    .from("refined_resumes")
    .select("pdf_file_path, docx_file_path")
    .eq("resume_id", id)
    .maybeSingle();

  // Permanently delete original PDF from private storage
  if (resume.original_file_path) {
    await auth.supabase.storage
      .from(ORIGINAL_BUCKET)
      .remove([resume.original_file_path]);
  }

  // Permanently delete generated exports from private storage
  const exportedPaths = [refined?.pdf_file_path, refined?.docx_file_path].filter(
    (p): p is string => Boolean(p)
  );
  if (exportedPaths.length > 0) {
    await auth.supabase.storage.from(EXPORTED_BUCKET).remove(exportedPaths);
  }

  // Delete DB row (cascades to resume_analysis, refined_resumes, download_history)
  const { error: deleteErr } = await auth.supabase
    .from("resumes")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.user.id);

  if (deleteErr) {
    return NextResponse.json(
      { error: "Failed to delete resume record." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
