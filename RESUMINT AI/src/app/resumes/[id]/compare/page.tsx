"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  RotateCcw,
  Save,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ResumeRenderer } from "@/components/resume/resume-renderer";
import { WorkflowStepper } from "@/components/resume/workflow-stepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import type {
  RefinedResumeContent,
  RefinementChange,
  ResumeFullPayload,
  TemplateId,
} from "@/types/resume";

export default function ResumeComparePage() {
  const params = useParams<{ id: string }>();
  const resumeId = params.id;

  const [data, setData] = useState<ResumeFullPayload | null>(null);
  const [content, setContent] = useState<RefinedResumeContent | null>(null);
  const [viewMode, setViewMode] = useState<"changes" | "document">("changes");
  const [editingChangeId, setEditingChangeId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
          setError(json.error || "Failed to load resume.");
          return;
        }
        setData(json);
        if (json.refined?.refined_content) {
          setContent(json.refined.refined_content);
        }
      } catch {
        setError("Network error while loading comparison view.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [resumeId]);

  /**
   * Replace matching text across the structured resume when user accepts, edits,
   * or restores a specific item in the comparison log.
   */
  function applyTextSwap(
    current: RefinedResumeContent,
    fromText: string,
    toText: string
  ): RefinedResumeContent {
    if (!fromText.trim()) return current;
    const next = structuredClone(current);
    const s = next.structured;

    if (s.summary && s.summary.includes(fromText)) {
      s.summary = s.summary.replace(fromText, toText);
    }
    s.experience = s.experience.map((e) => ({
      ...e,
      bullets: e.bullets.map((b) => (b === fromText ? toText : b.includes(fromText) ? b.replace(fromText, toText) : b)),
    }));
    s.projects = s.projects.map((p) => ({
      ...p,
      bullets: p.bullets.map((b) => (b === fromText ? toText : b.includes(fromText) ? b.replace(fromText, toText) : b)),
    }));
    s.achievements = s.achievements.map((a) => ({
      ...a,
      description:
        a.description && a.description.includes(fromText)
          ? a.description.replace(fromText, toText)
          : a.description,
    }));

    return next;
  }

  async function saveChanges(updated: RefinedResumeContent, note: string) {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/resumes/${resumeId}/refined`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refinedContent: updated }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save change.");
        return;
      }
      setContent(updated);
      setMessage(note);
      setTimeout(() => setMessage(null), 2800);
    } catch {
      setError("Network error while saving comparison update.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAccept(change: RefinementChange) {
    if (!content) return;
    let updated: RefinedResumeContent = {
      ...content,
      changes: content.changes.map((c) =>
        c.id === change.id ? { ...c, status: "accepted" } : c
      ),
    };
    if (change.status === "restored" && change.refined) {
      updated = applyTextSwap(updated, change.original, change.refined);
    }
    await saveChanges(updated, "Change accepted and saved.");
  }

  async function handleRestore(change: RefinementChange) {
    if (!content) return;
    let updated: RefinedResumeContent = {
      ...content,
      changes: content.changes.map((c) =>
        c.id === change.id ? { ...c, status: "restored" } : c
      ),
    };
    if (change.refined && change.original) {
      updated = applyTextSwap(updated, change.refined, change.original);
    }
    await saveChanges(updated, "Original wording restored.");
  }

  async function handleSaveManualEdit(change: RefinementChange) {
    if (!content) return;
    const prevActive = change.status === "restored" ? change.original : change.refined;
    let updated: RefinedResumeContent = {
      ...content,
      changes: content.changes.map((c) =>
        c.id === change.id
          ? { ...c, refined: editingText, status: "accepted" }
          : c
      ),
    };
    if (prevActive) {
      updated = applyTextSwap(updated, prevActive, editingText);
    }
    setEditingChangeId(null);
    await saveChanges(updated, "Manual edit applied and saved.");
  }

  const toneForType = (type: RefinementChange["changeType"]) => {
    switch (type) {
      case "removed":
        return "error";
      case "corrected":
        return "info";
      case "reorganized":
        return "warning";
      default:
        return "success";
    }
  };

  return (
    <AppShell pageTitle="Before & After Comparison">
      <PageTransition className="space-y-6">
        <WorkflowStepper
          resumeId={resumeId}
          hasAnalysis={Boolean(data?.analysis)}
          hasRefined={Boolean(data?.refined)}
        />

        {loading ? (
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-12 text-center text-sm text-[#667085]">
            Loading comparison view...
          </div>
        ) : !content ? (
          <Card>
            <CardContent className="p-10 text-center space-y-4">
              <p className="text-sm text-[#667085]">
                Generate the refined resume first to inspect before-and-after
                differences.
              </p>
              <Link href={`/resumes/${resumeId}/refine`}>
                <Button variant="primary">Go to Refinement</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#14243A]">
                  Before-and-After Comparison
                </h2>
                <p className="mt-0.5 text-sm text-[#667085]">
                  Review every revision side-by-side. Accept changes, edit
                  manually, or restore original content.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-md border border-[#E4E7EC] bg-white p-0.5">
                  <button
                    onClick={() => setViewMode("changes")}
                    className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer transition-colors ${
                      viewMode === "changes"
                        ? "bg-[#14243A] text-white"
                        : "text-[#667085] hover:text-[#182230]"
                    }`}
                  >
                    Change-by-Change ({content.changes.length})
                  </button>
                  <button
                    onClick={() => setViewMode("document")}
                    className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer transition-colors ${
                      viewMode === "document"
                        ? "bg-[#14243A] text-white"
                        : "text-[#667085] hover:text-[#182230]"
                    }`}
                  >
                    Full Document Side-by-Side
                  </button>
                </div>
                <Link href={`/resumes/${resumeId}/download`}>
                  <Button variant="accent" size="sm">
                    <Download className="h-3.5 w-3.5" />
                    Export
                  </Button>
                </Link>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#D64545]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="flex items-center gap-2 rounded-md border border-[#ABEFC6] bg-[#ECFDF3] px-4 py-2.5 text-sm text-[#16845B]">
                <CheckCircle2 className="h-4 w-4" />
                <span>{message}</span>
              </div>
            )}

            {viewMode === "changes" ? (
              <div className="space-y-4">
                <div className="hidden lg:grid grid-cols-2 gap-4 px-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#667085]">
                  <span>Original Resume</span>
                  <span>Refined Resume</span>
                </div>

                {content.changes.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center text-sm text-[#667085]">
                      No granular diff entries were logged for this draft. Switch
                      to Full Document Side-by-Side to compare the original text
                      and refined resume.
                    </CardContent>
                  </Card>
                ) : (
                  content.changes.map((change) => {
                    const isEditing = editingChangeId === change.id;
                    return (
                      <Card key={change.id}>
                        <CardHeader className="py-3 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F9FAFB]">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="neutral">{change.section}</Badge>
                            <Badge tone={toneForType(change.changeType)}>
                              {change.changeType}
                            </Badge>
                            {change.status === "restored" ? (
                              <Badge tone="warning">Original Restored</Badge>
                            ) : (
                              <Badge tone="success">Accepted</Badge>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Button
                              size="sm"
                              variant={
                                change.status === "accepted"
                                  ? "outline"
                                  : "primary"
                              }
                              disabled={saving}
                              onClick={() => handleAccept(change)}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Accept Changes
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={saving}
                              onClick={() => {
                                setEditingChangeId(change.id);
                                setEditingText(
                                  change.status === "restored"
                                    ? change.original
                                    : change.refined
                                );
                              }}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Edit Manually
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={saving || change.status === "restored"}
                              onClick={() => handleRestore(change)}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Restore Original
                            </Button>
                          </div>
                        </CardHeader>

                        <CardContent className="p-4 space-y-3">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="rounded-md border border-[#FECDCA] bg-[#FEF3F2]/70 p-3.5 text-sm">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#D64545] mb-1.5">
                                Original
                              </p>
                              <p className="text-[#475467] whitespace-pre-wrap leading-relaxed">
                                {change.original || "—"}
                              </p>
                            </div>

                            <div className="rounded-md border border-[#ABEFC6] bg-[#ECFDF3]/70 p-3.5 text-sm">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#16845B] mb-1.5">
                                Refined
                              </p>
                              {isEditing ? (
                                <div className="space-y-2">
                                  <textarea
                                    rows={3}
                                    value={editingText}
                                    onChange={(e) =>
                                      setEditingText(e.target.value)
                                    }
                                    className="w-full rounded-md border border-[#E4E7EC] bg-white p-2 text-sm text-[#182230] focus:border-[#356AE6] focus:outline-none"
                                  />
                                  <div className="flex items-center gap-2 justify-end">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => setEditingChangeId(null)}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="primary"
                                      loading={saving}
                                      onClick={() =>
                                        handleSaveManualEdit(change)
                                      }
                                    >
                                      <Save className="h-3.5 w-3.5" />
                                      Save Edit
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-[#182230] whitespace-pre-wrap leading-relaxed">
                                  {change.changeType === "removed" &&
                                  !change.refined
                                    ? "(Removed duplicate / unnecessary filler)"
                                    : change.refined || "—"}
                                </p>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-[#667085]">
                            <strong className="text-[#182230]">
                              Editorial note:
                            </strong>{" "}
                            {change.reason}
                          </p>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                <Card>
                  <CardHeader>
                    <CardTitle>Original Extracted Resume</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#475467] bg-[#F9FAFB] rounded-md border border-[#E4E7EC] p-4 max-h-[820px] overflow-y-auto">
                      {data?.resume.extracted_text || "No extracted text."}
                    </pre>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Refined Resume</CardTitle>
                  </CardHeader>
                  <CardContent className="bg-[#F5F7FA] p-4 overflow-x-auto max-h-[820px] overflow-y-auto">
                    <div className="origin-top-left scale-[0.72] sm:scale-[0.82] xl:scale-[0.68] w-[210mm]">
                      <ResumeRenderer
                        data={content.structured}
                        template={
                          (data?.refined?.selected_template as TemplateId) ||
                          "corporate-professional"
                        }
                        formatting={content.formatting}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </>
        )}
      </PageTransition>
    </AppShell>
  );
}
