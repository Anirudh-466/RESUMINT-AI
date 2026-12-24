import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-auth";
import {
  analyzeResumeWithGemini,
  GeminiConfigError,
} from "@/lib/ai/gemini";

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
      {
        error:
          "No extracted resume text is available for analysis. Please re-upload a valid text-based PDF.",
      },
      { status: 422 }
    );
  }

  await auth.supabase
    .from("resumes")
    .update({ processing_status: "analyzing", error_message: null })
    .eq("id", id)
    .eq("user_id", auth.user.id);

  try {
    const report = await analyzeResumeWithGemini(resume.extracted_text, {
      targetRole: resume.target_role,
      targetCompany: resume.target_company,
      jobDescription: resume.job_description,
    });

    const { data: analysisRow, error: saveErr } = await auth.supabase
      .from("resume_analysis")
      .upsert(
        {
          resume_id: id,
          quality_assessment: report.overallAssessment,
          repetition_report: report.repetitiveContent,
          grammar_report: report.languageImprovements,
          structural_report: {
            structuralImprovements: report.structuralImprovements,
            unnecessaryInformation: report.unnecessaryInformation,
            professionalRelevance: report.professionalRelevance,
            atsReadability: report.atsReadability,
            flaggedForReview: report.flaggedForReview,
          },
          improvement_suggestions: report.recommendedChanges,
        },
        { onConflict: "resume_id" }
      )
      .select()
      .single();

    if (saveErr || !analysisRow) {
      throw new Error("Failed to save analysis report.");
    }

    await auth.supabase
      .from("resumes")
      .update({ processing_status: "analyzed", error_message: null })
      .eq("id", id)
      .eq("user_id", auth.user.id);

    return NextResponse.json({ analysis: analysisRow, report });
  } catch (err) {
    console.error("[POST /api/resumes/[id]/analyze] error:", err);
    const message =
      err instanceof GeminiConfigError
        ? err.message
        : err instanceof Error
        ? err.message
        : "Resume analysis failed. Please try again.";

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
