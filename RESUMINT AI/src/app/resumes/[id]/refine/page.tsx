"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileEdit,
  Flag,
  GitCompareArrows,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ProcessingStages } from "@/components/resume/processing-stages";
import { WorkflowStepper } from "@/components/resume/workflow-stepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import type { ResumeFullPayload } from "@/types/resume";

export default function ResumeRefinePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const resumeId = params.id;

  const [data, setData] = useState<ResumeFullPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refining, setRefining] = useState(false);
  const [stageIndex, setStageIndex] = useState(4);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/resumes/${resumeId}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load resume.");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while loading resume.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  async function triggerRefinement() {
    setRefining(true);
    setError(null);
    setStageIndex(4); // 05. Refining Resume Content
    const t = setTimeout(() => setStageIndex(5), 3200);

    try {
      const res = await fetch(`/api/resumes/${resumeId}/refine`, {
        method: "POST",
      });
      clearTimeout(t);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Resume refinement failed.");
        return;
      }
      setStageIndex(6);
      await loadData();
    } catch {
      clearTimeout(t);
      setError("Network error while refining resume.");
    } finally {
      setRefining(false);
    }
  }

  const refined = data?.refined?.refined_content;

  return (
    <AppShell pageTitle="Resume Refinement">
      <PageTransition className="space-y-6">
        <WorkflowStepper
          resumeId={resumeId}
          hasAnalysis={Boolean(data?.analysis)}
          hasRefined={Boolean(data?.refined)}
        />

        {loading ? (
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-12 text-center text-sm text-[#667085]">
            Loading refinement workspace...
          </div>
        ) : refining ? (
          <ProcessingStages
            activeIndex={stageIndex}
            error={error}
            title="Refining Your Resume Content"
            subtitle="Consolidating duplicates, polishing language, organizing skills, and standardizing structure—without fabricating facts."
          />
        ) : !refined ? (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8 sm:p-10 text-center space-y-5">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#C7D7FE] bg-[#EEF4FF] text-[#2856C4]">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#14243A]">
                  Generate Refined Resume Draft
                </h2>
                <p className="mt-2 text-sm text-[#667085] leading-relaxed">
                  Using your original PDF text and editorial analysis report,
                  RESUMINT AI will refine sentence clarity, remove genuine
                  duplicates, group skills logically, and standardize headings
                  while preserving every factual detail.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-xs">
                {[
                  "Never invents metrics or skills",
                  "Omits empty unsupported sections",
                  "Logs every edit for side-by-side review",
                ].map((rule) => (
                  <div
                    key={rule}
                    className="flex items-start gap-2 rounded-md border border-[#E4E7EC] bg-[#F5F7FA] px-3 py-2.5 text-[#182230]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#16845B] shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </div>
                ))}
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#D64545] text-left">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-center gap-3 pt-2">
                <Link href={`/resumes/${resumeId}/analysis`}>
                  <Button variant="outline">Back to Analysis</Button>
                </Link>
                <Button variant="primary" size="lg" onClick={triggerRefinement}>
                  <Sparkles className="h-4 w-4" />
                  Start Refinement
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#16845B]">
                  Refinement Complete
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#14243A]">
                  Refined Resume Summary
                </h2>
                <p className="mt-0.5 text-sm text-[#667085]">
                  {refined.changes.length} documented editorial adjustments
                  applied to {data?.resume.original_filename}.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="outline" size="sm" onClick={triggerRefinement}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Regenerate Draft
                </Button>
                <Button
                  variant="primary"
                  onClick={() => router.push(`/resumes/${resumeId}/preview`)}
                >
                  Open Preview &amp; Editor
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {error && (
              <div className="rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#D64545]">
                {error}
              </div>
            )}

            {/* Quick Action Tiles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href={`/resumes/${resumeId}/preview`}>
                <Card className="h-full hover:border-[#356AE6] transition-colors cursor-pointer">
                  <CardContent className="p-5 flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#EEF4FF] text-[#2856C4]">
                      <FileEdit className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-semibold text-[#182230]">
                        Preview &amp; Edit
                      </h3>
                      <p className="mt-1 text-xs text-[#667085]">
                        Switch between 3 corporate templates and edit every
                        section on a live A4 canvas.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href={`/resumes/${resumeId}/compare`}>
                <Card className="h-full hover:border-[#356AE6] transition-colors cursor-pointer">
                  <CardContent className="p-5 flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F2F4F7] text-[#14243A]">
                      <GitCompareArrows className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-semibold text-[#182230]">
                        Before &amp; After Comparison
                      </h3>
                      <p className="mt-1 text-xs text-[#667085]">
                        Inspect each edit individually and accept, modify, or
                        restore original wording.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href={`/resumes/${resumeId}/download`}>
                <Card className="h-full hover:border-[#16845B] transition-colors cursor-pointer">
                  <CardContent className="p-5 flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#ECFDF3] text-[#16845B]">
                      <Download className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-semibold text-[#182230]">
                        Export PDF / DOCX
                      </h3>
                      <p className="mt-1 text-xs text-[#667085]">
                        Download print-ready, selectable-text A4 documents for
                        job applications.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Editor Notes & Flagged Items */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Editor Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  {refined.editorNotes.length === 0 ? (
                    <p className="text-sm text-[#667085]">
                      Standard corporate refinement rules were applied to your
                      document.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-sm text-[#182230]">
                      {refined.editorNotes.map((note, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-[#16845B] shrink-0 mt-0.5" />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Flag className="h-4 w-4 text-[#D98A22]" />
                    <CardTitle>Items Requiring Your Review</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {refined.flaggedItems.length === 0 ? (
                    <p className="text-sm text-[#667085]">
                      No ambiguous items required manual clarification.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {refined.flaggedItems.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-md border border-[#FEDF89] bg-[#FFFCF5] p-3 text-xs"
                        >
                          <p className="font-semibold text-[#B56E14]">
                            {item.section}
                          </p>
                          <p className="mt-0.5 text-[#475467]">
                            &ldquo;{item.excerpt}&rdquo;
                          </p>
                          <p className="mt-1 text-[#182230] font-medium">
                            {item.question}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Structured Sections Included */}
            <Card>
              <CardHeader>
                <CardTitle>Sections Included in Refined Document</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Badge tone="success">Contact Information</Badge>
                {refined.structured.summary && (
                  <Badge tone="success">Professional Summary</Badge>
                )}
                {refined.structured.skills.length > 0 && (
                  <Badge tone="success">
                    Skills ({refined.structured.skills.length} categories)
                  </Badge>
                )}
                {refined.structured.experience.length > 0 && (
                  <Badge tone="success">
                    Experience ({refined.structured.experience.length} roles)
                  </Badge>
                )}
                {refined.structured.projects.length > 0 && (
                  <Badge tone="success">
                    Projects ({refined.structured.projects.length})
                  </Badge>
                )}
                {refined.structured.education.length > 0 && (
                  <Badge tone="success">
                    Education ({refined.structured.education.length})
                  </Badge>
                )}
                {refined.structured.certifications.length > 0 && (
                  <Badge tone="success">
                    Certifications ({refined.structured.certifications.length})
                  </Badge>
                )}
                {refined.structured.achievements.length > 0 && (
                  <Badge tone="success">
                    Achievements ({refined.structured.achievements.length})
                  </Badge>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </PageTransition>
    </AppShell>
  );
}
