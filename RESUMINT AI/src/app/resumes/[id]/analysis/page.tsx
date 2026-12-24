"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CopyCheck,
  FileSearch,
  Flag,
  LayoutList,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Type,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ProcessingStages } from "@/components/resume/processing-stages";
import { WorkflowStepper } from "@/components/resume/workflow-stepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import type { ResumeFullPayload } from "@/types/resume";

export default function ResumeAnalysisPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const resumeId = params.id;

  const [data, setData] = useState<ResumeFullPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [stageIndex, setStageIndex] = useState(1);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/resumes/${resumeId}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load resume record.");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while loading analysis report.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  async function runAnalysis() {
    setRunning(true);
    setError(null);
    setStageIndex(1);
    const t1 = setTimeout(() => setStageIndex(2), 2000);
    const t2 = setTimeout(() => setStageIndex(3), 4500);

    try {
      const res = await fetch(`/api/resumes/${resumeId}/analyze`, {
        method: "POST",
      });
      clearTimeout(t1);
      clearTimeout(t2);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Analysis failed. Please try again.");
        return;
      }
      await loadData();
    } catch {
      clearTimeout(t1);
      clearTimeout(t2);
      setError("Network error while analysing resume.");
    } finally {
      setRunning(false);
    }
  }

  const analysis = data?.analysis;
  const struct = analysis?.structural_report;

  return (
    <AppShell pageTitle="Resume Analysis">
      <PageTransition className="space-y-6">
        <WorkflowStepper
          resumeId={resumeId}
          hasAnalysis={Boolean(analysis)}
          hasRefined={Boolean(data?.refined)}
        />

        {loading ? (
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-12 text-center text-sm text-[#667085]">
            Loading resume analysis report...
          </div>
        ) : running ? (
          <ProcessingStages
            activeIndex={stageIndex}
            error={error}
            title="Running Editorial Analysis"
            subtitle="Evaluating structure, repetition, grammar, professional relevance, and readability."
          />
        ) : error && !data ? (
          <div className="rounded-lg border border-[#FECDCA] bg-[#FEF3F2] p-6 text-sm text-[#D64545]">
            {error}
          </div>
        ) : !analysis ? (
          <Card>
            <CardContent className="p-10 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#E4E7EC] bg-[#F5F7FA] text-[#14243A]">
                <FileSearch className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#14243A]">
                  Analysis Report Not Generated Yet
                </h2>
                <p className="mt-1 text-sm text-[#667085] max-w-md mx-auto">
                  {data?.resume.original_filename} has been uploaded and text
                  extracted. Run the AI editorial engine to inspect real
                  findings.
                </p>
              </div>
              {error && (
                <div className="max-w-lg mx-auto rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-2.5 text-sm text-[#D64545]">
                  {error}
                </div>
              )}
              <Button variant="primary" onClick={runAnalysis}>
                <Sparkles className="h-4 w-4" />
                Run AI Analysis
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#356AE6]">
                  {data?.resume.original_filename}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#14243A]">
                  Resume Analysis Report
                </h2>
                {data?.resume.target_role && (
                  <p className="mt-0.5 text-xs text-[#667085]">
                    Evaluated for:{" "}
                    <strong className="text-[#182230]">
                      {data.resume.target_role}
                    </strong>
                    {data.resume.target_company
                      ? ` at ${data.resume.target_company}`
                      : ""}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="outline" size="sm" onClick={runAnalysis}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Re-run Analysis
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => router.push(`/resumes/${resumeId}/refine`)}
                >
                  Proceed to Refinement
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#D64545]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* 1. Overall Content Assessment */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FileSearch className="h-4.5 w-4.5 text-[#14243A]" />
                    <CardTitle>1. Overall Content Assessment</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="neutral">
                      ~{analysis.quality_assessment.estimatedWordCount} words
                    </Badge>
                    <Badge tone="info">
                      Target: {analysis.quality_assessment.recommendedLength}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-[#182230]">
                  {analysis.quality_assessment.summary}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-md border border-[#ABEFC6] bg-[#F6FEF9] p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#16845B] mb-2">
                      Observed Strengths
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#182230]">
                      {analysis.quality_assessment.strengths.map((s, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#16845B] shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-md border border-[#FEDF89] bg-[#FFFCF5] p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#B56E14] mb-2">
                      Priority Editing Areas
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#182230]">
                      {analysis.quality_assessment.priorityAreas.map((p, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 text-[#D98A22] shrink-0 mt-0.5" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 2. Repetitive Content Identified */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CopyCheck className="h-4.5 w-4.5 text-[#14243A]" />
                    <CardTitle>2. Repetitive Content Identified</CardTitle>
                  </div>
                  <Badge
                    tone={
                      analysis.repetition_report.length > 0
                        ? "warning"
                        : "success"
                    }
                  >
                    {analysis.repetition_report.length} finding
                    {analysis.repetition_report.length === 1 ? "" : "s"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {analysis.repetition_report.length === 0 ? (
                  <p className="text-sm text-[#667085]">
                    No significant duplicated sentences, skills, or bullet
                    points were identified.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {analysis.repetition_report.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge tone="warning">{item.category}</Badge>
                          <span className="text-xs text-[#667085]">
                            Locations: {item.occurrences.join(", ")}
                          </span>
                        </div>
                        <p className="text-sm text-[#182230] border-l-2 border-[#D98A22] pl-3">
                          &ldquo;{item.excerpt}&rdquo;
                        </p>
                        <p className="text-xs text-[#475467]">
                          <strong className="text-[#182230]">
                            Recommendation:
                          </strong>{" "}
                          {item.recommendation}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 3. Unnecessary Information */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trash2 className="h-4.5 w-4.5 text-[#14243A]" />
                    <CardTitle>3. Unnecessary Information</CardTitle>
                  </div>
                  <Badge tone="neutral">
                    {(struct?.unnecessaryInformation || []).length} item
                    {(struct?.unnecessaryInformation || []).length === 1
                      ? ""
                      : "s"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {(struct?.unnecessaryInformation || []).length === 0 ? (
                  <p className="text-sm text-[#667085]">
                    No clearly extraneous or irrelevant filler sections were
                    flagged.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {struct!.unnecessaryInformation.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-4 space-y-1.5"
                      >
                        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                          {item.section}
                        </span>
                        <p className="text-sm text-[#182230]">
                          &ldquo;{item.excerpt}&rdquo;
                        </p>
                        <p className="text-xs text-[#667085]">{item.reason}</p>
                        <p className="text-xs font-medium text-[#14243A]">
                          Action: {item.recommendation}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 4. Language Improvements */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Type className="h-4.5 w-4.5 text-[#14243A]" />
                    <CardTitle>4. Language Improvements</CardTitle>
                  </div>
                  <Badge tone="info">
                    {analysis.grammar_report.length} suggestion
                    {analysis.grammar_report.length === 1 ? "" : "s"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {analysis.grammar_report.length === 0 ? (
                  <p className="text-sm text-[#667085]">
                    Language and grammar appear strong with no critical issues
                    flagged.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {analysis.grammar_report.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-md border border-[#E4E7EC] p-4 space-y-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <Badge tone="neutral">{item.section}</Badge>
                          <Badge tone="info">{item.issueType}</Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                          <div className="rounded bg-[#FEF3F2] border border-[#FECDCA] px-3 py-2">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#D64545] mb-1">
                              Original
                            </p>
                            <p className="text-[#475467]">{item.original}</p>
                          </div>
                          <div className="rounded bg-[#ECFDF3] border border-[#ABEFC6] px-3 py-2">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#16845B] mb-1">
                              Suggested Rewrite
                            </p>
                            <p className="text-[#182230]">{item.suggestion}</p>
                          </div>
                        </div>
                        <p className="text-xs text-[#667085]">
                          {item.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 5. Structural Improvements */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <LayoutList className="h-4.5 w-4.5 text-[#14243A]" />
                  <CardTitle>5. Structural Improvements</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {(struct?.structuralImprovements || []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[#182230]">
                        {item.area}
                      </p>
                      <p className="text-sm text-[#475467]">
                        {item.observation}
                      </p>
                      <p className="text-xs text-[#14243A] font-medium">
                        Recommendation: {item.recommendation}
                      </p>
                    </div>
                    <Badge
                      tone={
                        item.priority === "high"
                          ? "error"
                          : item.priority === "medium"
                          ? "warning"
                          : "neutral"
                      }
                    >
                      {item.priority} priority
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* 6. Professional Relevance & 7. ATS Readability */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Target className="h-4.5 w-4.5 text-[#14243A]" />
                    <CardTitle>6. Professional Relevance</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="text-[#182230] leading-relaxed">
                    {struct?.professionalRelevance?.summary}
                  </p>
                  {struct?.professionalRelevance?.relevantStrengths?.length ? (
                    <div>
                      <p className="text-xs font-semibold text-[#16845B] mb-1.5">
                        Relevant Qualifications Present
                      </p>
                      <ul className="list-disc pl-4 space-y-1 text-[#475467]">
                        {struct.professionalRelevance.relevantStrengths.map(
                          (item, idx) => (
                            <li key={idx}>{item}</li>
                          )
                        )}
                      </ul>
                    </div>
                  ) : null}
                  {struct?.professionalRelevance?.missingRoleKeywords?.length ? (
                    <div>
                      <p className="text-xs font-semibold text-[#B56E14] mb-1.5">
                        Role Terms to Consider (only if accurate to you)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {struct.professionalRelevance.missingRoleKeywords.map(
                          (kw, idx) => (
                            <Badge key={idx} tone="warning">
                              {kw}
                            </Badge>
                          )
                        )}
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-[#14243A]" />
                    <CardTitle>7. ATS Readability</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="text-[#182230] leading-relaxed">
                    {struct?.atsReadability?.summary}
                  </p>
                  {struct?.atsReadability?.standardHeadingsCheck && (
                    <p className="text-xs text-[#475467]">
                      <strong className="text-[#182230]">Headings:</strong>{" "}
                      {struct.atsReadability.standardHeadingsCheck}
                    </p>
                  )}
                  {struct?.atsReadability?.formattingRisks?.length ? (
                    <div>
                      <p className="text-xs font-semibold text-[#D64545] mb-1">
                        Readability Risks Observed
                      </p>
                      <ul className="list-disc pl-4 space-y-1 text-[#475467]">
                        {struct.atsReadability.formattingRisks.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <p className="rounded-md border border-[#E4E7EC] bg-[#F5F7FA] px-3 py-2 text-[11px] text-[#667085]">
                    {struct?.atsReadability?.disclaimer ||
                      "Readability checks evaluate clarity and standard formatting only; no platform guarantees ATS selection."}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* 8. Recommended Changes */}
            <Card>
              <CardHeader>
                <CardTitle>8. Recommended Changes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-[#E4E7EC]">
                  {analysis.improvement_suggestions.map((rec) => (
                    <div
                      key={rec.id}
                      className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex items-start gap-3">
                        <Badge tone="neutral">{rec.section}</Badge>
                        <p className="text-sm text-[#182230]">
                          {rec.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge tone="info">{rec.changeType}</Badge>
                        <Badge
                          tone={
                            rec.impact === "high"
                              ? "success"
                              : rec.impact === "medium"
                              ? "warning"
                              : "neutral"
                          }
                        >
                          {rec.impact} impact
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Flagged for User Review */}
            {struct?.flaggedForReview && struct.flaggedForReview.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Flag className="h-4.5 w-4.5 text-[#D98A22]" />
                    <CardTitle>Items Flagged for Your Clarification</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {struct.flaggedForReview.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-md border border-[#FEDF89] bg-[#FFFCF5] p-3.5 text-sm"
                    >
                      <p className="text-xs font-semibold text-[#B56E14]">
                        {item.section}
                      </p>
                      <p className="mt-1 text-[#475467]">
                        &ldquo;{item.excerpt}&rdquo;
                      </p>
                      <p className="mt-1 font-medium text-[#182230]">
                        Review note: {item.question}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Bottom CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-lg border border-[#E4E7EC] bg-white p-5">
              <div>
                <p className="text-sm font-semibold text-[#182230]">
                  Ready to generate your refined resume?
                </p>
                <p className="text-xs text-[#667085]">
                  All edits preserve original facts and remain fully editable
                  before export.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link href="/dashboard">
                  <Button variant="outline">Back to Dashboard</Button>
                </Link>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => router.push(`/resumes/${resumeId}/refine`)}
                >
                  Proceed to Refinement
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </PageTransition>
    </AppShell>
  );
}
