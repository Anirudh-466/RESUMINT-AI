import { NextResponse } from "next/server";
import { ensureUserProfileRow, requireApiAuth } from "@/lib/api-auth";
import { EXPORTED_BUCKET, ORIGINAL_BUCKET } from "@/lib/constants";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { updateProfileSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  await ensureUserProfileRow(auth.supabase, auth.user);

  const [{ data: profile }, { data: downloads }] = await Promise.all([
    auth.supabase
      .from("users")
      .select("*")
      .eq("id", auth.user.id)
      .single(),
    auth.supabase
      .from("download_history")
      .select("id, resume_id, format, template_id, downloaded_at, resumes(original_filename)")
      .eq("user_id", auth.user.id)
      .order("downloaded_at", { ascending: false })
      .limit(25),
  ]);

  return NextResponse.json({
    profile: profile || {
      id: auth.user.id,
      email: auth.user.email || "",
      name: auth.user.user_metadata?.name || auth.user.email?.split("@")[0] || "User",
      created_at: auth.user.created_at,
      updated_at: auth.user.created_at,
    },
    downloads: downloads || [],
  });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  let body;
  try {
    body = updateProfileSchema.parse(await request.json());
  } catch {
    return NextResponse.json(
      { error: "Please provide a valid display name (2–100 characters)." },
      { status: 400 }
    );
  }

  const { data: updated, error } = await auth.supabase
    .from("users")
    .update({ name: body.name })
    .eq("id", auth.user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }

  await auth.supabase.auth.updateUser({ data: { name: body.name } });

  return NextResponse.json({ profile: updated });
}

export async function DELETE() {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  // Gather user's stored files to permanently remove them
  const { data: resumes } = await auth.supabase
    .from("resumes")
    .select("id, original_file_path")
    .eq("user_id", auth.user.id);

  if (resumes && resumes.length > 0) {
    const origPaths = resumes.map((r) => r.original_file_path).filter(Boolean);
    if (origPaths.length > 0) {
      await auth.supabase.storage.from(ORIGINAL_BUCKET).remove(origPaths);
    }

    const resumeIds = resumes.map((r) => r.id);
    const { data: refinedRows } = await auth.supabase
      .from("refined_resumes")
      .select("pdf_file_path, docx_file_path")
      .in("resume_id", resumeIds);

    const exportPaths = (refinedRows || [])
      .flatMap((r) => [r.pdf_file_path, r.docx_file_path])
      .filter((p): p is string => Boolean(p));
    if (exportPaths.length > 0) {
      await auth.supabase.storage.from(EXPORTED_BUCKET).remove(exportPaths);
    }
  }

  // Delete profile and cascading resume records
  await auth.supabase.from("resumes").delete().eq("user_id", auth.user.id);
  await auth.supabase.from("download_history").delete().eq("user_id", auth.user.id);
  await auth.supabase.from("users").delete().eq("id", auth.user.id);

  // If service role key is configured, also permanently remove auth.users record
  const adminClient = createServiceRoleClient();
  if (adminClient) {
    await adminClient.auth.admin.deleteUser(auth.user.id);
  }

  await auth.supabase.auth.signOut();

  return NextResponse.json({
    success: true,
    authRecordRemoved: Boolean(adminClient),
  });
}
