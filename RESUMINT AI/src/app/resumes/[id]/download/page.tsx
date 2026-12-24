"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  FileType,
  Printer,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ResumeRenderer } from "@/components/resume/resume-renderer";
import { WorkflowStepper } from "@/components/resume/workflow-stepper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import { RESUME_TEMPLATES } from "@/lib/constants";
import type { ResumeFullPayload, TemplateId } from "@/types/resume";

export default function ResumeDownloadPage() {
  const params = useParams<{ id: string }>();
  const resumeId = params.id;

  const [data, setData] = useState<ResumeFullPayload | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>(
    "corporate-professional"
  );
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/resumes/${resumeId}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Unable to load resume.");
          return;
        }
        setData(json);
        if (json.refined?.selected_template) {
          setSelectedTemplate(json.refined.selected_template as TemplateId);
        }
      } catch {
        setError("Network error while loading export page.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [resumeId]);

  async function handleExport(format: "pdf" | "docx") {
    setDownloading(format);
    setError(null);
    setMessage(null);
    try {
      // Persist template selection
      await fetch(`/api/resumes/${resumeId}/refined`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedTemplate, markCompleted: true }),
      });

      const res = await fetch(
        `/api/resumes/${resumeId}/export?format=${format}&template=${selectedTemplate}`
      );
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.error || `Failed to generate ${format.toUpperCase()}.`);
        return;
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="([^"]+)"/);
      const filename = match
        ? match[1]
        : `RESUMINT_Resume.${format}`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setMessage(
        `${format.toUpperCase()} downloaded successfully (${filename}).`
      );
    } catch {
      setError(`Unable to download ${format.toUpperCase()} file.`);
    } finally {
      setDownloading(null);
    }
  }

  const content = data?.refined?.refined_content;

  return (
    <AppShell pageTitle="Export & Download">
      <PageTransition className="space-y-6">
        <WorkflowStepper
          resumeId={resumeId}
          hasAnalysis={Boolean(data?.analysis)}
          hasRefined={Boolean(data?.refined)}
        />

        {loading ? (
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-12 text-center text-sm text-[#667085]">
            Preparing export options...
          </div>
        ) : !content ? (
          <Card>
            <CardContent className="p-10 text-center space-y-4">
              <p className="text-sm text-[#667085]">
                Complete refinement before exporting your document.
              </p>
              <Link href={`/resumes/${resumeId}/refine`}>
                <Button variant="primary">Go to Refinement</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#14243A]">
                Download Your Refined Resume
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                Select your final design and export in print-ready PDF or
                editable DOCX format. Both formats preserve selectable text,
                margins, bullet points, and multi-page layout.
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#D64545]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="flex items-center gap-2 rounded-md border border-[#ABEFC6] bg-[#ECFDF3] px-4 py-3 text-sm text-[#16845B]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            {/* Template Selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {RESUME_TEMPLATES.map((tpl) => {
                const active = selectedTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplate(tpl.id)}
                    className={`text-left rounded-lg border p-5 transition-colors cursor-pointer bg-white ${
                      active
                        ? "border-[#356AE6] ring-2 ring-[#356AE6]/15"
                        : "border-[#E4E7EC] hover:border-[#203A5C]/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-[0.08em] text-[#356AE6]">
                        {tpl.code}
                      </span>
                      {active && (
                        <CheckCircle2 className="h-4 w-4 text-[#16845B]" />
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-base font-semibold text-[#182230]">
                      {tpl.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#667085]">
                      {tpl.description}
                    </p>
                    <p className="mt-3 pt-2.5 border-t border-[#E4E7EC] text-[11px] text-[#475467]">
                      {tpl.recommendedFor}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Download Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#14243A] text-white">
                      <FileText className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <CardTitle>PDF Document (.pdf)</CardTitle>
                      <p className="text-xs text-[#667085]">
                        Best for submitting applications directly
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-[#475467]">
                    Generates an A4 multi-page PDF with crisp selectable text,
                    embedded standard typography, consistent margins, and zero
                    overlapping elements.
                  </p>
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    loading={downloading === "pdf"}
                    disabled={downloading !== null}
                    onClick={() => handleExport("pdf")}
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#203A5C] text-white">
                      <FileType className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <CardTitle>Word Document (.docx)</CardTitle>
                      <p className="text-xs text-[#667085]">
                        Best for further editing in Microsoft Word or Google Docs
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-[#475467]">
                    Generates a fully editable A4 Word file preserving structured
                    headings, right-aligned date tab stops, bullet lists, and
                    template styling.
                  </p>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full"
                    loading={downloading === "docx"}
                    disabled={downloading !== null}
                    onClick={() => handleExport("docx")}
                  >
                    <Download className="h-4 w-4" />
                    Download DOCX
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Live Final Preview */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Final Document Preview</CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.print()}
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print Preview
                  </Button>
                  <Link href={`/resumes/${resumeId}/preview`}>
                    <Button variant="ghost" size="sm">
                      Back to Editor
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="bg-[#E9EDF2] p-6 overflow-x-auto">
                <div className="mx-auto flex justify-center">
                  <div className="origin-top scale-[0.58] sm:scale-[0.8] lg:scale-[0.92]">
                    <ResumeRenderer
                      data={content.structured}
                      template={selectedTemplate}
                      formatting={content.formatting}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </PageTransition>
    </AppShell>
  );
}
