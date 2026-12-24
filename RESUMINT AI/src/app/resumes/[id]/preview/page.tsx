"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  GitCompareArrows,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ResumeRenderer } from "@/components/resume/resume-renderer";
import { WorkflowStepper } from "@/components/resume/workflow-stepper";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import { DEFAULT_ACCENT_COLORS, RESUME_TEMPLATES } from "@/lib/constants";
import { createClientId } from "@/lib/utils";
import type {
  RefinedResumeContent,
  ResumeFormattingOptions,
  ResumeFullPayload,
  StructuredResume,
  TemplateId,
} from "@/types/resume";

type EditorTab =
  | "design"
  | "contact"
  | "summary"
  | "skills"
  | "experience"
  | "projects"
  | "education"
  | "certifications"
  | "achievements";

const TABS: { id: EditorTab; label: string }[] = [
  { id: "design", label: "Template & Style" },
  { id: "contact", label: "Contact" },
  { id: "summary", label: "Summary" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "achievements", label: "Achievements" },
];

export default function ResumePreviewPage() {
  const params = useParams<{ id: string }>();
  const resumeId = params.id;

  const [data, setData] = useState<ResumeFullPayload | null>(null);
  const [content, setContent] = useState<RefinedResumeContent | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>(
    "corporate-professional"
  );
  const [activeTab, setActiveTab] = useState<EditorTab>("design");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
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
          setSelectedTemplate(
            (json.refined.selected_template as TemplateId) ||
              "corporate-professional"
          );
        }
      } catch {
        setError("Network error while loading preview.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [resumeId]);

  const formatting: ResumeFormattingOptions = content?.formatting || {
    fontScale: "standard",
    accentColor: "#14243A",
    showDividers: true,
  };

  function updateStructured(
    updater: (prev: StructuredResume) => StructuredResume
  ) {
    setContent((prev) => {
      if (!prev) return prev;
      return { ...prev, structured: updater(prev.structured) };
    });
    setDirty(true);
  }

  function updateFormatting(
    updater: (prev: ResumeFormattingOptions) => ResumeFormattingOptions
  ) {
    setContent((prev) => {
      if (!prev) return prev;
      const base: ResumeFormattingOptions = prev.formatting || {
        fontScale: "standard",
        accentColor: "#14243A",
        showDividers: true,
      };
      return { ...prev, formatting: updater(base) };
    });
    setDirty(true);
  }

  async function handleSave() {
    if (!content) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/resumes/${resumeId}/refined`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refinedContent: content,
          selectedTemplate,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save changes.");
        return;
      }
      setDirty(false);
      setMessage("Changes saved to your document.");
      setTimeout(() => setMessage(null), 2600);
    } catch {
      setError("Network error while saving changes.");
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full h-9 rounded-md border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#356AE6] focus:outline-none";
  const areaCls =
    "w-full rounded-md border border-[#E4E7EC] bg-white px-3 py-2 text-sm text-[#182230] focus:border-[#356AE6] focus:outline-none resize-y";

  return (
    <AppShell pageTitle="Resume Preview & Editor">
      <PageTransition className="space-y-5">
        <WorkflowStepper
          resumeId={resumeId}
          hasAnalysis={Boolean(data?.analysis)}
          hasRefined={Boolean(data?.refined)}
        />

        {loading ? (
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-12 text-center text-sm text-[#667085]">
            Loading live A4 preview...
          </div>
        ) : !content ? (
          <Card>
            <CardContent className="p-10 text-center space-y-4">
              <p className="text-sm text-[#667085]">
                No refined resume draft exists yet for this document.
              </p>
              <Link href={`/resumes/${resumeId}/refine`}>
                <Button variant="primary">Generate Refined Draft</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-[#E4E7EC] bg-white px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#182230] truncate">
                    {content.structured.contact.fullName}
                  </p>
                  <p className="text-xs text-[#667085]">
                    {dirty ? "Unsaved changes" : "All changes saved"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant={dirty ? "accent" : "outline"}
                  size="sm"
                  loading={saving}
                  onClick={handleSave}
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Changes
                </Button>
                <Link href={`/resumes/${resumeId}/compare`}>
                  <Button variant="outline" size="sm">
                    <GitCompareArrows className="h-3.5 w-3.5" />
                    Compare
                  </Button>
                </Link>
                <Link href={`/resumes/${resumeId}/download`}>
                  <Button variant="primary" size="sm">
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </Button>
                </Link>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-2.5 text-sm text-[#D64545]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {message && (
              <div className="flex items-center gap-2 rounded-md border border-[#ABEFC6] bg-[#ECFDF3] px-4 py-2.5 text-sm text-[#16845B]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            {/* Split Editor + Live A4 Preview */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left Editor Panel */}
              <div className="xl:col-span-5 rounded-lg border border-[#E4E7EC] bg-white overflow-hidden">
                <div className="border-b border-[#E4E7EC] bg-[#F9FAFB] px-2 py-2 flex flex-wrap gap-1">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                        activeTab === tab.id
                          ? "bg-[#14243A] text-white"
                          : "text-[#667085] hover:bg-[#E4E7EC]/60 hover:text-[#182230]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="p-5 space-y-4 max-h-[760px] overflow-y-auto">
                  {activeTab === "design" && (
                    <div className="space-y-5">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#667085] mb-2.5">
                          Select Template
                        </p>
                        <div className="space-y-2.5">
                          {RESUME_TEMPLATES.map((tpl) => {
                            const active = selectedTemplate === tpl.id;
                            return (
                              <button
                                key={tpl.id}
                                type="button"
                                onClick={() => {
                                  setSelectedTemplate(tpl.id);
                                  setDirty(true);
                                }}
                                className={`w-full text-left rounded-md border p-3.5 transition-colors cursor-pointer ${
                                  active
                                    ? "border-[#356AE6] bg-[#EEF4FF]/60"
                                    : "border-[#E4E7EC] bg-white hover:border-[#203A5C]/40"
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold tracking-[0.08em] text-[#356AE6]">
                                    {tpl.code}
                                  </span>
                                  {active && (
                                    <span className="text-[10px] font-semibold text-[#16845B]">
                                      Selected
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 font-display text-sm font-semibold text-[#182230]">
                                  {tpl.name}
                                </p>
                                <p className="mt-0.5 text-xs text-[#667085]">
                                  {tpl.description}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#667085] mb-2">
                          Spacing &amp; Type Scale
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {(["compact", "standard", "spacious"] as const).map(
                            (scale) => (
                              <button
                                key={scale}
                                type="button"
                                onClick={() =>
                                  updateFormatting((f) => ({
                                    ...f,
                                    fontScale: scale,
                                  }))
                                }
                                className={`h-9 rounded-md border text-xs font-medium capitalize cursor-pointer ${
                                  formatting.fontScale === scale
                                    ? "border-[#14243A] bg-[#14243A] text-white"
                                    : "border-[#E4E7EC] bg-white text-[#182230]"
                                }`}
                              >
                                {scale}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {selectedTemplate !== "ats-classic" && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#667085] mb-2">
                            Header Accent Color
                          </p>
                          <div className="flex items-center gap-2.5">
                            {DEFAULT_ACCENT_COLORS.map((c) => (
                              <button
                                key={c.value}
                                type="button"
                                title={c.name}
                                onClick={() =>
                                  updateFormatting((f) => ({
                                    ...f,
                                    accentColor: c.value,
                                  }))
                                }
                                className={`h-8 w-8 rounded-md border-2 cursor-pointer ${
                                  formatting.accentColor === c.value
                                    ? "border-[#356AE6] scale-105"
                                    : "border-white shadow-xs"
                                }`}
                                style={{ backgroundColor: c.value }}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      <label className="flex items-center gap-2.5 text-sm text-[#182230] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formatting.showDividers}
                          onChange={(e) =>
                            updateFormatting((f) => ({
                              ...f,
                              showDividers: e.target.checked,
                            }))
                          }
                          className="rounded border-[#D0D5DD]"
                        />
                        Show section divider lines
                      </label>
                    </div>
                  )}

                  {activeTab === "contact" && (
                    <div className="space-y-3">
                      {(
                        [
                          ["fullName", "Full Name"],
                          ["headline", "Professional Headline"],
                          ["email", "Email"],
                          ["phone", "Phone"],
                          ["location", "Location"],
                          ["linkedin", "LinkedIn"],
                          ["github", "GitHub"],
                          ["website", "Website / Portfolio"],
                        ] as const
                      ).map(([field, label]) => (
                        <div key={field}>
                          <label className="block text-xs font-medium text-[#667085] mb-1">
                            {label}
                          </label>
                          <input
                            type="text"
                            value={content.structured.contact[field] || ""}
                            onChange={(e) =>
                              updateStructured((prev) => ({
                                ...prev,
                                contact: {
                                  ...prev.contact,
                                  [field]: e.target.value,
                                },
                              }))
                            }
                            className={inputCls}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === "summary" && (
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-[#182230]">
                        Professional Summary
                      </label>
                      <textarea
                        rows={7}
                        value={content.structured.summary || ""}
                        onChange={(e) =>
                          updateStructured((prev) => ({
                            ...prev,
                            summary: e.target.value,
                          }))
                        }
                        placeholder="Concise summary grounded strictly in your actual background..."
                        className={areaCls}
                      />
                    </div>
                  )}

                  {activeTab === "skills" && (
                    <div className="space-y-4">
                      {content.structured.skills.map((group, idx) => (
                        <div
                          key={idx}
                          className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={group.category}
                              placeholder="Category (e.g., Languages)"
                              onChange={(e) =>
                                updateStructured((prev) => {
                                  const skills = [...prev.skills];
                                  skills[idx] = {
                                    ...skills[idx],
                                    category: e.target.value,
                                  };
                                  return { ...prev, skills };
                                })
                              }
                              className={inputCls}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  skills: prev.skills.filter(
                                    (_, i) => i !== idx
                                  ),
                                }))
                              }
                              className="p-1.5 text-[#D64545] hover:bg-[#FEF3F2] rounded cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={group.items.join(", ")}
                            placeholder="Comma-separated skills..."
                            onChange={(e) =>
                              updateStructured((prev) => {
                                const skills = [...prev.skills];
                                skills[idx] = {
                                  ...skills[idx],
                                  items: e.target.value
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                };
                                return { ...prev, skills };
                              })
                            }
                            className={areaCls}
                          />
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateStructured((prev) => ({
                            ...prev,
                            skills: [
                              ...prev.skills,
                              { category: "New Category", items: [] },
                            ],
                          }))
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Skill Category
                      </Button>
                    </div>
                  )}

                  {activeTab === "experience" && (
                    <div className="space-y-4">
                      {content.structured.experience.map((exp, idx) => (
                        <div
                          key={exp.id}
                          className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#14243A]">
                              Role {idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  experience: prev.experience.filter(
                                    (x) => x.id !== exp.id
                                  ),
                                }))
                              }
                              className="p-1 text-[#D64545] hover:bg-[#FEF3F2] rounded cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <input
                            className={inputCls}
                            placeholder="Role Title"
                            value={exp.role}
                            onChange={(e) =>
                              updateStructured((prev) => ({
                                ...prev,
                                experience: prev.experience.map((x) =>
                                  x.id === exp.id
                                    ? { ...x, role: e.target.value }
                                    : x
                                ),
                              }))
                            }
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              className={inputCls}
                              placeholder="Company"
                              value={exp.company}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  experience: prev.experience.map((x) =>
                                    x.id === exp.id
                                      ? { ...x, company: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                            <input
                              className={inputCls}
                              placeholder="Location"
                              value={exp.location || ""}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  experience: prev.experience.map((x) =>
                                    x.id === exp.id
                                      ? { ...x, location: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              className={inputCls}
                              placeholder="Start Date"
                              value={exp.startDate}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  experience: prev.experience.map((x) =>
                                    x.id === exp.id
                                      ? { ...x, startDate: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                            <input
                              className={inputCls}
                              placeholder="End Date"
                              value={exp.endDate}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  experience: prev.experience.map((x) =>
                                    x.id === exp.id
                                      ? { ...x, endDate: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#667085] mb-1">
                              Bullet points (one per line)
                            </label>
                            <textarea
                              rows={4}
                              className={areaCls}
                              value={exp.bullets.join("\n")}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  experience: prev.experience.map((x) =>
                                    x.id === exp.id
                                      ? {
                                          ...x,
                                          bullets: e.target.value
                                            .split("\n")
                                            .map((l) => l.trim())
                                            .filter(Boolean),
                                        }
                                      : x
                                  ),
                                }))
                              }
                            />
                          </div>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateStructured((prev) => ({
                            ...prev,
                            experience: [
                              ...prev.experience,
                              {
                                id: createClientId("exp"),
                                role: "Role Title",
                                company: "Company Name",
                                startDate: "",
                                endDate: "Present",
                                bullets: [],
                              },
                            ],
                          }))
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Experience
                      </Button>
                    </div>
                  )}

                  {activeTab === "projects" && (
                    <div className="space-y-4">
                      {content.structured.projects.map((proj, idx) => (
                        <div
                          key={proj.id}
                          className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#14243A]">
                              Project {idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  projects: prev.projects.filter(
                                    (x) => x.id !== proj.id
                                  ),
                                }))
                              }
                              className="p-1 text-[#D64545] hover:bg-[#FEF3F2] rounded cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <input
                            className={inputCls}
                            placeholder="Project Name"
                            value={proj.name}
                            onChange={(e) =>
                              updateStructured((prev) => ({
                                ...prev,
                                projects: prev.projects.map((x) =>
                                  x.id === proj.id
                                    ? { ...x, name: e.target.value }
                                    : x
                                ),
                              }))
                            }
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              className={inputCls}
                              placeholder="Role (optional)"
                              value={proj.role || ""}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  projects: prev.projects.map((x) =>
                                    x.id === proj.id
                                      ? { ...x, role: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                            <input
                              className={inputCls}
                              placeholder="Date (optional)"
                              value={proj.date || ""}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  projects: prev.projects.map((x) =>
                                    x.id === proj.id
                                      ? { ...x, date: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                          </div>
                          <input
                            className={inputCls}
                            placeholder="Technologies (comma-separated)"
                            value={(proj.technologies || []).join(", ")}
                            onChange={(e) =>
                              updateStructured((prev) => ({
                                ...prev,
                                projects: prev.projects.map((x) =>
                                  x.id === proj.id
                                    ? {
                                        ...x,
                                        technologies: e.target.value
                                          .split(",")
                                          .map((t) => t.trim())
                                          .filter(Boolean),
                                      }
                                    : x
                                ),
                              }))
                            }
                          />
                          <textarea
                            rows={3}
                            className={areaCls}
                            placeholder="Project bullets (one per line)"
                            value={proj.bullets.join("\n")}
                            onChange={(e) =>
                              updateStructured((prev) => ({
                                ...prev,
                                projects: prev.projects.map((x) =>
                                  x.id === proj.id
                                    ? {
                                        ...x,
                                        bullets: e.target.value
                                          .split("\n")
                                          .map((l) => l.trim())
                                          .filter(Boolean),
                                      }
                                    : x
                                ),
                              }))
                            }
                          />
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateStructured((prev) => ({
                            ...prev,
                            projects: [
                              ...prev.projects,
                              {
                                id: createClientId("proj"),
                                name: "Project Name",
                                bullets: [],
                              },
                            ],
                          }))
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Project
                      </Button>
                    </div>
                  )}

                  {activeTab === "education" && (
                    <div className="space-y-4">
                      {content.structured.education.map((edu, idx) => (
                        <div
                          key={edu.id}
                          className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3.5 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#14243A]">
                              Education {idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  education: prev.education.filter(
                                    (x) => x.id !== edu.id
                                  ),
                                }))
                              }
                              className="p-1 text-[#D64545] hover:bg-[#FEF3F2] rounded cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <input
                            className={inputCls}
                            placeholder="Degree"
                            value={edu.degree}
                            onChange={(e) =>
                              updateStructured((prev) => ({
                                ...prev,
                                education: prev.education.map((x) =>
                                  x.id === edu.id
                                    ? { ...x, degree: e.target.value }
                                    : x
                                ),
                              }))
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Institution"
                            value={edu.institution}
                            onChange={(e) =>
                              updateStructured((prev) => ({
                                ...prev,
                                education: prev.education.map((x) =>
                                  x.id === edu.id
                                    ? { ...x, institution: e.target.value }
                                    : x
                                ),
                              }))
                            }
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              className={inputCls}
                              placeholder="Start Date"
                              value={edu.startDate || ""}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  education: prev.education.map((x) =>
                                    x.id === edu.id
                                      ? { ...x, startDate: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                            <input
                              className={inputCls}
                              placeholder="End Date"
                              value={edu.endDate || ""}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  education: prev.education.map((x) =>
                                    x.id === edu.id
                                      ? { ...x, endDate: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                          </div>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateStructured((prev) => ({
                            ...prev,
                            education: [
                              ...prev.education,
                              {
                                id: createClientId("edu"),
                                degree: "Degree",
                                institution: "Institution",
                              },
                            ],
                          }))
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Education
                      </Button>
                    </div>
                  )}

                  {activeTab === "certifications" && (
                    <div className="space-y-3">
                      {content.structured.certifications.map((cert) => (
                        <div
                          key={cert.id}
                          className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3 space-y-2"
                        >
                          <div className="flex gap-2">
                            <input
                              className={inputCls}
                              placeholder="Certification Name"
                              value={cert.name}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  certifications: prev.certifications.map((x) =>
                                    x.id === cert.id
                                      ? { ...x, name: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  certifications: prev.certifications.filter(
                                    (x) => x.id !== cert.id
                                  ),
                                }))
                              }
                              className="p-1.5 text-[#D64545] hover:bg-[#FEF3F2] rounded cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              className={inputCls}
                              placeholder="Issuer"
                              value={cert.issuer || ""}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  certifications: prev.certifications.map((x) =>
                                    x.id === cert.id
                                      ? { ...x, issuer: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                            <input
                              className={inputCls}
                              placeholder="Date"
                              value={cert.date || ""}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  certifications: prev.certifications.map((x) =>
                                    x.id === cert.id
                                      ? { ...x, date: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                          </div>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateStructured((prev) => ({
                            ...prev,
                            certifications: [
                              ...prev.certifications,
                              { id: createClientId("cert"), name: "" },
                            ],
                          }))
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Certification
                      </Button>
                    </div>
                  )}

                  {activeTab === "achievements" && (
                    <div className="space-y-3">
                      {content.structured.achievements.map((ach) => (
                        <div
                          key={ach.id}
                          className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3 space-y-2"
                        >
                          <div className="flex gap-2">
                            <input
                              className={inputCls}
                              placeholder="Achievement Title"
                              value={ach.title}
                              onChange={(e) =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.map((x) =>
                                    x.id === ach.id
                                      ? { ...x, title: e.target.value }
                                      : x
                                  ),
                                }))
                              }
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateStructured((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.filter(
                                    (x) => x.id !== ach.id
                                  ),
                                }))
                              }
                              className="p-1.5 text-[#D64545] hover:bg-[#FEF3F2] rounded cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            className={areaCls}
                            placeholder="Brief description (optional)"
                            value={ach.description || ""}
                            onChange={(e) =>
                              updateStructured((prev) => ({
                                ...prev,
                                achievements: prev.achievements.map((x) =>
                                  x.id === ach.id
                                    ? { ...x, description: e.target.value }
                                    : x
                                ),
                              }))
                            }
                          />
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateStructured((prev) => ({
                            ...prev,
                            achievements: [
                              ...prev.achievements,
                              { id: createClientId("ach"), title: "" },
                            ],
                          }))
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Achievement
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Live A4 Preview */}
              <div className="xl:col-span-7 rounded-lg border border-[#E4E7EC] bg-[#E9EDF2] p-4 sm:p-6 overflow-x-auto">
                <div className="mx-auto flex justify-center">
                  <div className="origin-top scale-[0.5] sm:scale-[0.72] md:scale-[0.84] xl:scale-[0.76] 2xl:scale-[0.9]">
                    <ResumeRenderer
                      data={content.structured}
                      template={selectedTemplate}
                      formatting={formatting}
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </PageTransition>
    </AppShell>
  );
}
