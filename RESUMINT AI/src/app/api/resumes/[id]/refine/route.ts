import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-auth";
import {
  GeminiConfigError,
  refineResumeWithGemini,
} from "@/lib/ai/gemini";
import type { ResumeAnalysisReport } from "@/types/resume";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  const { data: resume, error: fetchErr } = await auth.supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .single();

  if (fetchErr || !resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  if (!resume.extracted_text || resume.extracted_text.trim().length < 20) {
    return NextResponse.json(
      { error: "Extracted text is missing. Please re-upload your resume." },
      { status: 422 }
    );
  }

  const { data: analysisRow } = await auth.supabase
    .from("resume_analysis")
    .select("*")
    .eq("resume_id", id)
    .maybeSingle();

  let analysisReport: ResumeAnalysisReport | null = null;
  if (analysisRow) {
    const struct = analysisRow.structural_report || {};
    analysisReport = {
      overallAssessment: analysisRow.quality_assessment,
      repetitiveContent: analysisRow.repetition_report || [],
      languageImprovements: analysisRow.grammar_report || [],
      structuralImprovements: struct.structuralImprovements || [],
      unnecessaryInformation: struct.unnecessaryInformation || [],
      professionalRelevance: struct.professionalRelevance || {
        summary: "",
        relevantStrengths: [],
        missingRoleKeywords: [],
        sectionGuidance: [],
      },
      atsReadability: struct.atsReadability || {
        summary: "",
        standardHeadingsCheck: "",
        formattingRisks: [],
        readabilityObservations: [],
        disclaimer: "",
      },
      recommendedChanges: analysisRow.improvement_suggestions || [],
      flaggedForReview: struct.flaggedForReview || [],
    };
  }

  await auth.supabase
    .from("resumes")
    .update({ processing_status: "refining", error_message: null })
    .eq("id", id)
    .eq("user_id", auth.user.id);

  try {
    const refinedContent = await refineResumeWithGemini(
      resume.extracted_text,
      analysisReport,
      {
        targetRole: resume.target_role,
        targetCompany: resume.target_company,
        jobDescription: resume.job_description,
      }
    );

    const { data: refinedRow, error: saveErr } = await auth.supabase
      .from("refined_resumes")
      .upsert(
        {
          resume_id: id,
          refined_content: refinedContent,
          selected_template: "corporate-professional",
          pdf_file_path: null,
          docx_file_path: null,
        },
        { onConflict: "resume_id" }
      )
      .select()
      .single();

    if (saveErr || !refinedRow) {
      throw new Error("Failed to save refined resume.");
    }

    await auth.supabase
      .from("resumes")
      .update({ processing_status: "refined", error_message: null })
      .eq("id", id)
      .eq("user_id", auth.user.id);

    return NextResponse.json({ refined: refinedRow });
  } catch (err) {
    console.error("[POST /api/resumes/[id]/refine] error:", err);
    const message =
      err instanceof GeminiConfigError
        ? err.message
        : err instanceof Error
        ? err.message
        : "Resume refinement failed. Please try again.";

    await auth.supabase
      .from("resumes")
      .update({ processing_status: "failed", error_message: message })
      .eq("id", id)
      .eq("user_id", auth.user.id);

    return NextResponse.json(
      { error: message },
      { status: err instanceof GeminiConfigError ? 503 : 500 }
    );
  }
}
