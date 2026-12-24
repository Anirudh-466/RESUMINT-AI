export type ResumeStatus =
  | "uploaded"
  | "extracting"
  | "analyzing"
  | "analyzed"
  | "refining"
  | "refined"
  | "completed"
  | "failed";

export type ProcessingStageId =
  | "extracting"
  | "structure"
  | "repetition"
  | "language"
  | "refining"
  | "generating";

export type TemplateId =
  | "corporate-professional"
  | "ats-classic"
  | "modern-executive";

export interface ResumeFormattingOptions {
  fontScale: "compact" | "standard" | "spacious";
  accentColor: string;
  showDividers: boolean;
}

export interface ResumeContact {
  fullName: string;
  headline?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  website?: string;
  github?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location?: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role?: string;
  technologies?: string[];
  date?: string;
  link?: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  details?: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer?: string;
  date?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description?: string;
  date?: string;
}

export interface StructuredResume {
  contact: ResumeContact;
  summary?: string;
  skills: SkillGroup[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
}

export interface RepetitionFinding {
  id: string;
  category: string;
  excerpt: string;
  occurrences: string[];
  recommendation: string;
}

export interface UnnecessaryFinding {
  id: string;
  section: string;
  excerpt: string;
  reason: string;
  recommendation: string;
}

export interface LanguageFinding {
  id: string;
  section: string;
  issueType: "grammar" | "spelling" | "informal" | "weak" | "verbose" | "unclear";
  original: string;
  suggestion: string;
  explanation: string;
}

export interface StructuralFinding {
  id: string;
  area: string;
  observation: string;
  recommendation: string;
  priority: "high" | "medium" | "low";
}

export interface RecommendedChange {
  id: string;
  section: string;
  changeType: "remove" | "refine" | "reorganize" | "standardize" | "flag";
  description: string;
  impact: "high" | "medium" | "low";
}

export interface FlaggedItem {
  id: string;
  section: string;
  excerpt: string;
  question: string;
}

export interface ResumeAnalysisReport {
  overallAssessment: {
    summary: string;
    strengths: string[];
    priorityAreas: string[];
    estimatedWordCount: number;
    recommendedLength: string;
  };
  repetitiveContent: RepetitionFinding[];
  unnecessaryInformation: UnnecessaryFinding[];
  languageImprovements: LanguageFinding[];
  structuralImprovements: StructuralFinding[];
  professionalRelevance: {
    summary: string;
    relevantStrengths: string[];
    missingRoleKeywords: string[];
    sectionGuidance: string[];
  };
  atsReadability: {
    summary: string;
    standardHeadingsCheck: string;
    formattingRisks: string[];
    readabilityObservations: string[];
    disclaimer: string;
  };
  recommendedChanges: RecommendedChange[];
  flaggedForReview: FlaggedItem[];
}

export interface RefinementChange {
  id: string;
  section: string;
  changeType: "refined" | "removed" | "reorganized" | "corrected" | "standardized";
  original: string;
  refined: string;
  reason: string;
  status: "accepted" | "restored";
}

export interface RefinedResumeContent {
  structured: StructuredResume;
  changes: RefinementChange[];
  editorNotes: string[];
  flaggedItems: FlaggedItem[];
  formatting?: ResumeFormattingOptions;
}

export interface ResumeRecord {
  id: string;
  user_id: string;
  original_filename: string;
  original_file_path: string;
  file_size_bytes: number;
  extracted_text: string | null;
  target_role: string | null;
  target_company: string | null;
  job_description: string | null;
  upload_date: string;
  updated_at: string;
  processing_status: ResumeStatus;
  error_message: string | null;
}

export interface ResumeAnalysisRecord {
  id: string;
  resume_id: string;
  quality_assessment: ResumeAnalysisReport["overallAssessment"];
  repetition_report: ResumeAnalysisReport["repetitiveContent"];
  grammar_report: ResumeAnalysisReport["languageImprovements"];
  structural_report: {
    structuralImprovements: ResumeAnalysisReport["structuralImprovements"];
    unnecessaryInformation: ResumeAnalysisReport["unnecessaryInformation"];
    professionalRelevance: ResumeAnalysisReport["professionalRelevance"];
    atsReadability: ResumeAnalysisReport["atsReadability"];
    flaggedForReview: ResumeAnalysisReport["flaggedForReview"];
  };
  improvement_suggestions: ResumeAnalysisReport["recommendedChanges"];
  created_at: string;
}

export interface RefinedResumeRecord {
  id: string;
  resume_id: string;
  refined_content: RefinedResumeContent;
  selected_template: TemplateId;
  pdf_file_path: string | null;
  docx_file_path: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfileRecord {
  id: string;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface ResumeFullPayload {
  resume: ResumeRecord;
  analysis: ResumeAnalysisRecord | null;
  refined: RefinedResumeRecord | null;
}
