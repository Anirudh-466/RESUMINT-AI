import { NextResponse } from "next/server";
import { ensureUserProfileRow, requireApiAuth } from "@/lib/api-auth";
import { MAX_FILE_SIZE_BYTES, ORIGINAL_BUCKET } from "@/lib/constants";
import {
  extractPdfTextFromBuffer,
  PdfExtractionError,
} from "@/lib/pdf/extract";
import { sanitizeFilename } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("resumes")
    .select(
      "id, user_id, original_filename, original_file_path, file_size_bytes, target_role, target_company, upload_date, updated_at, processing_status, error_message, resume_analysis(id), refined_resumes(id, selected_template, pdf_file_path, docx_file_path, updated_at)"
    )
    .eq("user_id", auth.user.id)
    .order("upload_date", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to load resumes from database." },
      { status: 500 }
    );
  }

  return NextResponse.json({ resumes: data || [] });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  try {
    await ensureUserProfileRow(auth.supabase, auth.user);

    const formData = await request.formData();
    const file = formData.get("file");
    const targetRole = String(formData.get("targetRole") || "").trim() || null;
    const targetCompany = String(formData.get("targetCompany") || "").trim() || null;
    const jobDescription = String(formData.get("jobDescription") || "").trim() || null;

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a PDF resume file." },
        { status: 400 }
      );
    }

    const isPdfExtension = file.name.toLowerCase().endsWith(".pdf");
    const isPdfMime = file.type === "application/pdf" || file.type === "";
    if (!isPdfExtension || !isPdfMime) {
      return NextResponse.json(
        { error: "Only PDF files are accepted." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "The uploaded PDF file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the maximum allowed size of 10 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // 1. Validate PDF integrity, password protection & extract text BEFORE storing
    let extraction;
    try {
      extraction = await extractPdfTextFromBuffer(buffer);
    } catch (err) {
      if (err instanceof PdfExtractionError) {
        return NextResponse.json(
          { error: err.message, code: err.code },
          { status: 422 }
        );
      }
      return NextResponse.json(
        { error: "Unable to process the uploaded PDF document." },
        { status: 422 }
      );
    }

    // 2. Upload original PDF to private Supabase Storage bucket scoped to user ID
    const cleanBase = sanitizeFilename(file.name);
    const storagePath = `${auth.user.id}/${Date.now()}-${cleanBase}.pdf`;

    const { error: storageError } = await auth.supabase.storage
      .from(ORIGINAL_BUCKET)
      .upload(storagePath, buffer, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (storageError) {
      return NextResponse.json(
        {
          error:
            "Unable to save the PDF to private storage. Ensure the 'resumes-original' bucket and storage policies are created.",
        },
        { status: 500 }
      );
    }

    // 3. Create database record
    const { data: resumeRow, error: dbError } = await auth.supabase
      .from("resumes")
      .insert({
        user_id: auth.user.id,
        original_filename: file.name,
        original_file_path: storagePath,
        file_size_bytes: file.size,
        extracted_text: extraction.text,
        target_role: targetRole,
        target_company: targetCompany,
        job_description: jobDescription,
        processing_status: "uploaded",
        error_message: null,
      })
      .select()
      .single();

    if (dbError || !resumeRow) {
      // Clean up orphaned file
      await auth.supabase.storage.from(ORIGINAL_BUCKET).remove([storagePath]);
      return NextResponse.json(
        { error: "Failed to save resume metadata." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        resume: resumeRow,
        extractionMeta: {
          pageCount: extraction.pageCount,
          wordCount: extraction.wordCount,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/resumes] error:", err);
    return NextResponse.json(
      { error: "Unexpected error while uploading your resume." },
      { status: 500 }
    );
  }
}
