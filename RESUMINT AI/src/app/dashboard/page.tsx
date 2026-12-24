"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  FileText,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import { STATUS_LABELS } from "@/lib/constants";
import { formatDate, formatFileSize } from "@/lib/utils";
import type { ResumeStatus } from "@/types/resume";

interface DashboardResumeRow {
  id: string;
  original_filename: string;
  file_size_bytes: number;
  target_role: string | null;
  upload_date: string;
  updated_at: string;
  processing_status: ResumeStatus;
  resume_analysis: { id: string }[] | { id: string } | null;
  refined_resumes:
    | { id: string; selected_template: string }[]
    | { id: string; selected_template: string }
    | null;
}

function hasRelation(val: unknown): boolean {
  if (!val) return false;
  if (Array.isArray(val)) return val.length > 0;
  return true;
}

export default function DashboardPage() {
  const [resumes, setResumes] = useState<DashboardResumeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function fetchResumes() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/resumes", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to load your documents.");
        return;
      }
      setResumes(data.resumes || []);
    } catch {
      setError("Network error while loading your workspace.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchResumes();
  }, []);

  async function handleDelete(id: string, filename: string) {
    const confirmed = window.confirm(
      `Permanently delete "${filename}" and all associated analysis and refined exports? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to delete document.");
        return;
      }
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch {
      setError("Network error while deleting document.");
    } finally {
      setDeletingId(null);
    }
  }

  const totalUploaded = resumes.length;
  const totalRefined = resumes.filter(
    (r) =>
      hasRelation(r.refined_resumes) ||
      r.processing_status === "refined" ||
      r.processing_status === "completed"
  ).length;
  const totalProcessing = resumes.filter((r) =>
    ["extracting", "analyzing", "refining"].includes(r.processing_status)
  ).length;
  const totalCompleted = resumes.filter(
    (r) => r.processing_status === "completed"
  ).length;

  const filteredResumes = resumes.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.original_filename.toLowerCase().includes(q) ||
      (r.target_role || "").toLowerCase().includes(q) ||
      r.processing_status.toLowerCase().includes(q)
    );
  });

  const stats = [
    {
      label: "Total Resumes Uploaded",
      value: totalUploaded,
      icon: FileText,
      color: "text-[#14243A]",
    },
    {
      label: "Resumes Refined",
      value: totalRefined,
      icon: Sparkles,
      color: "text-[#356AE6]",
    },
    {
      label: "Processing",
      value: totalProcessing,
      icon: Clock,
      color: "text-[#D98A22]",
    },
    {
      label: "Completed",
      value: totalCompleted,
      icon: CheckCircle2,
      color: "text-[#16845B]",
    },
  ];

  return (
    <AppShell pageTitle="Dashboard">
      <PageTransition className="space-y-6">
        {/* Heading Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#14243A]">
              Professional Workspace
            </h2>
            <p className="mt-0.5 text-sm text-[#667085]">
              Manage and refine your professional documents.
            </p>
          </div>
          <Link href="/upload">
            <Button variant="primary" size="md">
              <Plus className="h-4 w-4" />
              Upload New Resume
            </Button>
          </Link>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#D64545]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="p-5 flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#667085]">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-display text-2xl font-bold text-[#182230]">
                      {loading ? "—" : stat.value}
                    </p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E4E7EC] bg-[#F5F7FA]">
                    <Icon className={`h-4.5 w-4.5 ${stat.color}`} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent Documents Table */}
        <Card id="documents">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle>Recent Documents</CardTitle>
              <p className="text-xs text-[#667085] mt-0.5">
                All uploaded resumes and generated refinements are private to
                your account.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents..."
                className="w-full h-9 rounded-md border border-[#E4E7EC] bg-[#F5F7FA] pl-9 pr-3 text-sm text-[#182230] placeholder:text-[#98A2B3] focus:bg-white focus:border-[#356AE6] focus:outline-none"
              />
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {loading ? (
              <div className="p-10 text-center text-sm text-[#667085]">
                Loading your documents...
              </div>
            ) : filteredResumes.length === 0 ? (
              <div className="p-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#E4E7EC] bg-[#F5F7FA] text-[#667085] mb-3">
                  <Upload className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-semibold text-[#182230]">
                  {resumes.length === 0
                    ? "No resumes uploaded yet"
                    : "No matching documents"}
                </h3>
                <p className="mt-1 text-sm text-[#667085] max-w-sm mx-auto">
                  {resumes.length === 0
                    ? "Upload an existing PDF resume to receive an editorial analysis and refined corporate version."
                    : "Try adjusting your search query."}
                </p>
                {resumes.length === 0 && (
                  <div className="mt-5">
                    <Link href="/upload">
                      <Button variant="primary" size="sm">
                        <Plus className="h-4 w-4" />
                        Upload Your First Resume
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                      <th className="py-3 px-5">Document Name</th>
                      <th className="py-3 px-4">Upload Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Last Modified</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC] text-sm">
                    {filteredResumes.map((doc) => {
                      const statusInfo = STATUS_LABELS[doc.processing_status] || {
                        label: doc.processing_status,
                        tone: "neutral" as const,
                      };
                      const refinedExists = hasRelation(doc.refined_resumes);
                      const viewHref = refinedExists
                        ? `/resumes/${doc.id}/preview`
                        : `/resumes/${doc.id}/analysis`;

                      return (
                        <tr
                          key={doc.id}
                          className="hover:bg-[#F9FAFB] transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#E4E7EC] bg-[#F5F7FA] text-[#14243A]">
                                <FileText className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <Link
                                  href={viewHref}
                                  className="font-medium text-[#182230] hover:text-[#356AE6] truncate block max-w-[260px]"
                                >
                                  {doc.original_filename}
                                </Link>
                                <p className="text-xs text-[#667085]">
                                  {formatFileSize(doc.file_size_bytes)}
                                  {doc.target_role ? ` · ${doc.target_role}` : ""}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-[#667085] whitespace-nowrap">
                            {formatDate(doc.upload_date)}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <Badge tone={statusInfo.tone}>
                              {statusInfo.label}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4 text-[#667085] whitespace-nowrap">
                            {formatDate(doc.updated_at)}
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center justify-end gap-1">
                              <Link
                                href={`/resumes/${doc.id}/analysis`}
                                title="View Analysis"
                                className="p-1.5 rounded-md text-[#667085] hover:bg-[#F2F4F7] hover:text-[#14243A]"
                              >
                                <Eye className="h-4 w-4" />
                              </Link>
                              <Link
                                href={
                                  refinedExists
                                    ? `/resumes/${doc.id}/preview`
                                    : `/resumes/${doc.id}/refine`
                                }
                                title="Edit / Refine"
                                className="p-1.5 rounded-md text-[#667085] hover:bg-[#F2F4F7] hover:text-[#14243A]"
                              >
                                <Edit3 className="h-4 w-4" />
                              </Link>
                              {refinedExists ? (
                                <Link
                                  href={`/resumes/${doc.id}/download`}
                                  title="Download"
                                  className="p-1.5 rounded-md text-[#667085] hover:bg-[#F2F4F7] hover:text-[#16845B]"
                                >
                                  <Download className="h-4 w-4" />
                                </Link>
                              ) : (
                                <span
                                  title="Refine before downloading"
                                  className="p-1.5 rounded-md text-[#D0D5DD] cursor-not-allowed"
                                >
                                  <Download className="h-4 w-4" />
                                </span>
                              )}
                              <button
                                onClick={() =>
                                  handleDelete(doc.id, doc.original_filename)
                                }
                                disabled={deletingId === doc.id}
                                title="Delete"
                                className="p-1.5 rounded-md text-[#667085] hover:bg-[#FEF3F2] hover:text-[#D64545] cursor-pointer disabled:opacity-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </PageTransition>
    </AppShell>
  );
}
