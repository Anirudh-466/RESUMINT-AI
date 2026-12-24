import type { TemplateId } from "@/types/resume";

export const TARGET_JOB_ROLES = [
  "Software Developer",
  "Data Analyst",
  "Machine Learning Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Business Analyst",
  "Other",
] as const;

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const PROCESSING_STAGES = [
  { id: "extracting", number: "01", label: "Extracting Document Content" },
  { id: "structure", number: "02", label: "Analysing Resume Structure" },
  { id: "repetition", number: "03", label: "Detecting Repetitive Information" },
  { id: "language", number: "04", label: "Improving Professional Language" },
  { id: "refining", number: "05", label: "Refining Resume Content" },
  { id: "generating", number: "06", label: "Generating Final Document" },
] as const;

export interface TemplateMetadata {
  id: TemplateId;
  code: string;
  name: string;
  description: string;
  highlights: string[];
  recommendedFor: string;
}

export const RESUME_TEMPLATES: TemplateMetadata[] = [
  {
    id: "corporate-professional",
    code: "TEMPLATE 01",
    name: "Corporate Professional",
    description:
      "Refined typography, structured section dividers, and balanced whitespace designed for corporate and enterprise applications.",
    highlights: ["Minimal design", "Clean headings", "Balanced spacing", "Clear hierarchy"],
    recommendedFor: "Corporate roles, consulting, management & engineering",
  },
  {
    id: "ats-classic",
    code: "TEMPLATE 02",
    name: "ATS Classic",
    description:
      "Strict single-column structure using conventional headings and plain formatting to support straightforward text parsing.",
    highlights: ["Single-column layout", "Standard headings", "No decorative graphics", "Direct text extraction"],
    recommendedFor: "Online job portals & structured enterprise screening",
  },
  {
    id: "modern-executive",
    code: "TEMPLATE 03",
    name: "Modern Executive",
    description:
      "Elevated header treatment with crisp horizontal separation, refined spacing, and restrained navy-slate accent styling.",
    highlights: ["Executive header", "Refined spacing", "Section separation", "Polished hierarchy"],
    recommendedFor: "Senior professionals, leads, analysts & product roles",
  },
];

export const DEFAULT_ACCENT_COLORS = [
  { name: "Primary Navy", value: "#14243A" },
  { name: "Secondary Navy", value: "#203A5C" },
  { name: "Accent Blue", value: "#356AE6" },
  { name: "Slate Charcoal", value: "#344054" },
];

export const ORIGINAL_BUCKET = "resumes-original";
export const EXPORTED_BUCKET = "resumes-exported";

export const STATUS_LABELS: Record<
  string,
  { label: string; tone: "neutral" | "info" | "success" | "warning" | "error" }
> = {
  uploaded: { label: "Uploaded", tone: "neutral" },
  extracting: { label: "Extracting", tone: "info" },
  analyzing: { label: "Analyzing", tone: "info" },
  analyzed: { label: "Analyzed", tone: "warning" },
  refining: { label: "Refining", tone: "info" },
  refined: { label: "Refined", tone: "success" },
  completed: { label: "Completed", tone: "success" },
  failed: { label: "Action Required", tone: "error" },
};
