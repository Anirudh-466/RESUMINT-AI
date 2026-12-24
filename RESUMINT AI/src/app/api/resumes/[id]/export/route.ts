import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-auth";
import { EXPORTED_BUCKET } from "@/lib/constants";
import { generateResumeDocxBuffer } from "@/lib/export/docx";
import { generateResumePdfBytes } from "@/lib/export/pdf";
import { sanitizeFilename } from "@/lib/utils";
import type { RefinedResumeContent, TemplateId } from "@/types/resume";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") === "docx" ? "docx" : "pdf";
  const templateOverride = searchParams.get("template") as TemplateId | null;

  const { data: resume, error: rErr } = await auth.supabase
    .from("resumes")
    .select("id, user_id, original_filename")
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .single();

  if (rErr || !resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  const { data: refined, error: refErr } = await auth.supabase
    .from("refined_resumes")
    .select("*")
    .eq("resume_id", id)
    .single();

  if (refErr || !refined) {
    return NextResponse.json(
      { error: "This resume has not been refined yet." },
      { status: 404 }
    );
  }

  const content = refined.refined_content as RefinedResumeContent;
  const validTemplates: TemplateId[] = [
    "corporate-professional",
    "ats-classic",
    "modern-executive",
  ];
  const selectedTemplate: TemplateId =
    templateOverride && validTemplates.includes(templateOverride)
      ? templateOverride
      : (refined.selected_template as TemplateId) || "corporate-professional";

  const baseName = sanitizeFilename(
    content.structured.contact.fullName || resume.original_filename
  );
  const filename = `${baseName}_RESUMINT.${format}`;

  try {
    let bytes: Uint8Array;
    let contentType: string;

    if (format === "docx") {
      const buffer = await generateResumeDocxBuffer(
        content.structured,
        selectedTemplate,
        content.formatting
      );
      bytes = new Uint8Array(buffer);
      contentType =
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    } else {
      bytes = await generateResumePdfBytes(
        content.structured,
        selectedTemplate,
        content.formatting
      );
      contentType = "application/pdf";
    }

    // Store copy in private exported bucket (best-effort; still streams document if bucket setup is pending)
    const storagePath = `${auth.user.id}/${id}/${selectedTemplate}.${format}`;
    const { error: uploadErr } = await auth.supabase.storage
      .from(EXPORTED_BUCKET)
      .upload(storagePath, bytes, { contentType, upsert: true });

    if (!uploadErr) {
      await auth.supabase
        .from("refined_resumes")
        .update(
          format === "pdf"
            ? { pdf_file_path: storagePath }
            : { docx_file_path: storagePath }
        )
        .eq("id", refined.id);
    }

    await auth.supabase.from("download_history").insert({
      user_id: auth.user.id,
      resume_id: id,
      format,
      template_id: selectedTemplate,
    });

    await auth.supabase
      .from("resumes")
      .update({ processing_status: "completed" })
      .eq("id", id)
      .eq("user_id", auth.user.id);

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[GET /api/resumes/[id]/export] error:", err);
    return NextResponse.json(
      { error: `Failed to generate ${format.toUpperCase()} document.` },
      { status: 500 }
    );
  }
}
