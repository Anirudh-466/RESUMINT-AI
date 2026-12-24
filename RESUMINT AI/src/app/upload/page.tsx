"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ProcessingStages } from "@/components/resume/processing-stages";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import { MAX_FILE_SIZE_BYTES, TARGET_JOB_ROLES } from "@/lib/constants";
import { formatFileSize } from "@/lib/utils";

export default function UploadPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [targetRole, setTargetRole] = useState<string>("");
  const [targetCompany, setTargetCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);

  const [uploadProgress, setUploadProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [processError, setProcessError] = useState<string | null>(null);
  const [uploadedResumeId, setUploadedResumeId] = useState<string | null>(null);

  function validateSelectedFile(candidate: File): string | null {
    const isPdfExt = candidate.name.toLowerCase().endsWith(".pdf");
    const isPdfMime = candidate.type === "application/pdf" || candidate.type === "";
    if (!isPdfExt || !isPdfMime) {
      return "Only PDF documents are supported. Please select a .pdf file.";
    }
    if (candidate.size === 0) {
      return "The selected file is empty. Please choose a valid resume PDF.";
    }
    if (candidate.size > MAX_FILE_SIZE_BYTES) {
      return `File size (${formatFileSize(candidate.size)}) exceeds the 10 MB limit.`;
    }
    return null;
  }

  function handleSelectFile(candidate: File | null) {
    setFileError(null);
    setProcessError(null);
    if (!candidate) return;
    const err = validateSelectedFile(candidate);
    if (err) {
      setFileError(err);
      setFile(null);
      return;
    }
    setFile(candidate);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0] || null;
    handleSelectFile(dropped);
  }

  function uploadFileWithProgress(formData: FormData): Promise<{
    resume: { id: string };
    extractionMeta: { pageCount: number; wordCount: number };
  }> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/resumes");

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const pct = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(pct);
        }
      };

      xhr.onload = () => {
        let parsed: Record<string, unknown> = {};
        try {
          parsed = JSON.parse(xhr.responseText || "{}");
        } catch {
          reject(new Error("Unexpected response from server during upload."));
          return;
        }
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(
            parsed as {
              resume: { id: string };
              extractionMeta: { pageCount: number; wordCount: number };
            }
          );
        } else {
          reject(
            new Error(
              typeof parsed.error === "string"
                ? parsed.error
                : "Upload failed. Please check the file and try again."
            )
          );
        }
      };

      xhr.onerror = () => {
        reject(new Error("Network error occurred while uploading the file."));
      };

      xhr.send(formData);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setFileError("Please select a PDF resume to upload.");
      return;
    }

    setFileError(null);
    setProcessError(null);
    setIsProcessing(true);
    setUploadProgress(0);
    setStageIndex(0); // 01. Extracting Document Content

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (targetRole) formData.append("targetRole", targetRole);
      if (targetCompany.trim()) {
        formData.append("targetCompany", targetCompany.trim());
      }
      if (jobDescription.trim()) {
        formData.append("jobDescription", jobDescription.trim());
      }

      const uploadResult = await uploadFileWithProgress(formData);
      const resumeId = uploadResult.resume.id;
      setUploadedResumeId(resumeId);
      setUploadProgress(100);

      // Advance smoothly through real server analysis stage
      setStageIndex(1); // 02. Analysing Resume Structure
      const timer1 = setTimeout(() => setStageIndex((s) => (s < 2 ? 2 : s)), 1800);
      const timer2 = setTimeout(() => setStageIndex((s) => (s < 3 ? 3 : s)), 4200);

      const analyzeRes = await fetch(`/api/resumes/${resumeId}/analyze`, {
        method: "POST",
      });
      clearTimeout(timer1);
      clearTimeout(timer2);

      const analyzeData = await analyzeRes.json().catch(() => ({}));
      if (!analyzeRes.ok) {
        setProcessError(
          analyzeData.error ||
            "Your resume was uploaded, but AI analysis could not be completed. You can retry from the analysis page."
        );
        return;
      }

      setStageIndex(4);
      router.push(`/resumes/${resumeId}/analysis`);
    } catch (err) {
      setProcessError(
        err instanceof Error
          ? err.message
          : "Unable to complete resume upload and analysis."
      );
    }
  }

  return (
    <AppShell pageTitle="Upload Resume">
      <PageTransition className="max-w-4xl mx-auto space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#14243A]">
            Upload Your Existing Resume
          </h2>
          <p className="mt-1 text-sm text-[#667085]">
            Submit your current resume to begin the professional refinement
            process.
          </p>
        </div>

        {isProcessing ? (
          <div className="space-y-4">
            <ProcessingStages
              activeIndex={stageIndex}
              error={processError}
              title="Analysing Your Resume"
              subtitle="RESUMINT AI is extracting text from your PDF and running a factual editorial review."
            />
            {processError && (
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsProcessing(false);
                    setProcessError(null);
                  }}
                >
                  Return to Upload
                </Button>
                {uploadedResumeId && (
                  <Button
                    variant="primary"
                    onClick={() =>
                      router.push(`/resumes/${uploadedResumeId}/analysis`)
                    }
                  >
                    Open Resume Record
                  </Button>
                )}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Upload Dropzone Card */}
            <Card>
              <CardHeader>
                <CardTitle>Document Upload</CardTitle>
                <p className="text-xs text-[#667085]">
                  PDF format only &middot; Maximum file size: 10 MB &middot;
                  Text-based PDFs recommended
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <input
                  ref={inputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    handleSelectFile(e.target.files?.[0] || null);
                    e.target.value = "";
                  }}
                />

                {!file ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={onDrop}
                    onClick={() => inputRef.current?.click()}
                    className={`cursor-pointer rounded-lg border-2 border-dashed px-6 py-12 text-center transition-colors ${
                      dragActive
                        ? "border-[#356AE6] bg-[#EEF4FF]/60"
                        : "border-[#D0D5DD] bg-[#F9FAFB] hover:border-[#203A5C] hover:bg-[#F5F7FA]"
                    }`}
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#E4E7EC] bg-white text-[#14243A] mb-4">
                      <UploadCloud className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-[#182230]">
                      Drag and drop your PDF resume here
                    </p>
                    <p className="mt-1 text-xs text-[#667085]">
                      or click to browse files from your device
                    </p>
                    <div className="mt-5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          inputRef.current?.click();
                        }}
                      >
                        Browse PDF Files
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#C7D7FE] bg-[#EEF4FF] text-[#2856C4]">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#182230] truncate">
                          {file.name}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-[#667085]">
                          <span>{formatFileSize(file.size)}</span>
                          <span>&middot;</span>
                          <span className="inline-flex items-center gap-1 text-[#16845B] font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            PDF validated
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => inputRef.current?.click()}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Replace
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setFile(null);
                          setFileError(null);
                        }}
                        className="text-[#D64545] hover:bg-[#FEF3F2] hover:text-[#D64545]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>
                  </div>
                )}

                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-[#667085]">
                      <span>Uploading document...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E4E7EC] overflow-hidden">
                      <div
                        className="h-full bg-[#356AE6] transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {fileError && (
                  <div className="flex items-start gap-2 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#D64545]">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{fileError}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Optional Context Card */}
            <Card>
              <CardHeader>
                <CardTitle>Target Career Context (Optional)</CardTitle>
                <p className="text-xs text-[#667085]">
                  These fields help the editor evaluate relevance against your
                  target position without fabricating qualifications.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="targetRole"
                      className="block text-xs font-semibold text-[#182230] mb-1.5"
                    >
                      Target Job Role
                    </label>
                    <select
                      id="targetRole"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      className="w-full h-10 rounded-md border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#356AE6] focus:outline-none focus:ring-2 focus:ring-[#356AE6]/15"
                    >
                      <option value="">Select a target role (optional)</option>
                      {TARGET_JOB_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="targetCompany"
                      className="block text-xs font-semibold text-[#182230] mb-1.5"
                    >
                      Target Company
                    </label>
                    <input
                      id="targetCompany"
                      type="text"
                      value={targetCompany}
                      onChange={(e) => setTargetCompany(e.target.value)}
                      placeholder="e.g., Deloitte, Microsoft, Stripe"
                      className="w-full h-10 rounded-md border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] placeholder:text-[#98A2B3] focus:border-[#356AE6] focus:outline-none focus:ring-2 focus:ring-[#356AE6]/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="jobDescription"
                    className="block text-xs font-semibold text-[#182230] mb-1.5"
                  >
                    Job Description
                  </label>
                  <textarea
                    id="jobDescription"
                    rows={5}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the relevant job description so the analysis can identify existing relevant strengths and terminology alignment..."
                    className="w-full rounded-md border border-[#E4E7EC] bg-white px-3 py-2.5 text-sm text-[#182230] placeholder:text-[#98A2B3] focus:border-[#356AE6] focus:outline-none focus:ring-2 focus:ring-[#356AE6]/15 resize-y"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard")}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={!file}
              >
                Analyse Resume
              </Button>
            </div>
          </form>
        )}
      </PageTransition>
    </AppShell>
  );
}
