"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Save,
  Trash2,
  User,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import { STATUS_LABELS } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/utils";
import type { ResumeStatus, UserProfileRecord } from "@/types/resume";

interface DownloadLogRow {
  id: string;
  resume_id: string;
  format: string;
  template_id: string;
  downloaded_at: string;
  resumes: { original_filename: string } | null;
}

interface HistoryResumeRow {
  id: string;
  original_filename: string;
  upload_date: string;
  processing_status: ResumeStatus;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [name, setName] = useState("");
  const [downloads, setDownloads] = useState<DownloadLogRow[]>([]);
  const [resumes, setResumes] = useState<HistoryResumeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [profRes, resRes] = await Promise.all([
          fetch("/api/profile", { cache: "no-store" }),
          fetch("/api/resumes", { cache: "no-store" }),
        ]);
        const profJson = await profRes.json();
        const resJson = await resRes.json();

        if (profRes.ok) {
          setProfile(profJson.profile);
          setName(profJson.profile?.name || "");
          setDownloads(profJson.downloads || []);
        } else {
          setError(profJson.error || "Unable to load profile.");
        }
        if (resRes.ok) {
          setResumes(resJson.resumes || []);
        }
      } catch {
        setError("Network error while loading profile.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to update profile.");
        return;
      }
      setProfile(json.profile);
      setMessage("Profile updated successfully.");
      setTimeout(() => setMessage(null), 2600);
    } catch {
      setError("Network error while updating profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteResume(id: string, filename: string) {
    if (!window.confirm(`Permanently delete "${filename}"?`)) return;
    const res = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setResumes((prev) => prev.filter((r) => r.id !== id));
      setDownloads((prev) => prev.filter((d) => d.resume_id !== id));
    }
  }

  return (
    <AppShell pageTitle="User Profile">
      <PageTransition className="max-w-5xl mx-auto space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#14243A]">
            Profile &amp; Document History
          </h2>
          <p className="mt-0.5 text-sm text-[#667085]">
            Manage your personal information, uploaded resumes, and export
            history.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#D64545]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {message && (
          <div className="flex items-center gap-2 rounded-md border border-[#ABEFC6] bg-[#ECFDF3] px-4 py-3 text-sm text-[#16845B]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* Personal Profile Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-4.5 w-4.5 text-[#14243A]" />
              <CardTitle>Personal Information</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-[#667085]">Loading profile...</p>
            ) : (
              <form
                onSubmit={handleSaveProfile}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-10 rounded-md border border-[#E4E7EC] bg-white px-3 text-sm focus:border-[#356AE6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={profile?.email || ""}
                    className="w-full h-10 rounded-md border border-[#E4E7EC] bg-[#F5F7FA] px-3 text-sm text-[#667085] cursor-not-allowed"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-between pt-2">
                  <p className="text-xs text-[#667085]">
                    Member since {formatDate(profile?.created_at)}
                  </p>
                  <Button type="submit" loading={saving} size="sm">
                    <Save className="h-3.5 w-3.5" />
                    Save Profile
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Uploaded & Refined Document History */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-4.5 w-4.5 text-[#14243A]" />
              <CardTitle>Uploaded &amp; Refined Resumes</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {resumes.length === 0 ? (
              <p className="p-6 text-sm text-[#667085]">
                No resumes in your account history yet.
              </p>
            ) : (
              <div className="divide-y divide-[#E4E7EC]">
                {resumes.map((r) => {
                  const s = STATUS_LABELS[r.processing_status] || {
                    label: r.processing_status,
                    tone: "neutral" as const,
                  };
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between px-5 py-3.5 gap-3"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/resumes/${r.id}/analysis`}
                          className="text-sm font-medium text-[#182230] hover:text-[#356AE6] truncate block"
                        >
                          {r.original_filename}
                        </Link>
                        <p className="text-xs text-[#667085]">
                          Uploaded {formatDate(r.upload_date)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <Badge tone={s.tone}>{s.label}</Badge>
                        <button
                          onClick={() =>
                            handleDeleteResume(r.id, r.original_filename)
                          }
                          title="Delete permanently"
                          className="p-1.5 rounded text-[#667085] hover:bg-[#FEF3F2] hover:text-[#D64545] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Download History */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Download className="h-4.5 w-4.5 text-[#14243A]" />
              <CardTitle>Download History</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {downloads.length === 0 ? (
              <p className="p-6 text-sm text-[#667085]">
                Your exported PDF and DOCX downloads will appear here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                      <th className="py-2.5 px-5">Document</th>
                      <th className="py-2.5 px-4">Format</th>
                      <th className="py-2.5 px-4">Template</th>
                      <th className="py-2.5 px-5 text-right">Downloaded</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                    {downloads.map((d) => (
                      <tr key={d.id}>
                        <td className="py-3 px-5 font-medium text-[#182230]">
                          {d.resumes?.original_filename || "Resume"}
                        </td>
                        <td className="py-3 px-4 uppercase text-xs font-semibold text-[#203A5C]">
                          {d.format}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#667085] capitalize">
                          {d.template_id.replace(/-/g, " ")}
                        </td>
                        <td className="py-3 px-5 text-right text-xs text-[#667085]">
                          {formatDateTime(d.downloaded_at)}
                        </td>
                      </tr>
                    ))}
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
