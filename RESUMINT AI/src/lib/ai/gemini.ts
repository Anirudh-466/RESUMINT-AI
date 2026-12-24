import { GoogleGenAI } from "@google/genai";
import { analysisReportSchema, refinementContentSchema } from "@/lib/validation";
import { isGeminiConfigured } from "@/lib/utils";
import type {
  RefinedResumeContent,
  ResumeAnalysisReport,
} from "@/types/resume";

export class GeminiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiConfigError";
  }
}

export interface ResumeContextInput {
  targetRole?: string | null;
  targetCompany?: string | null;
  jobDescription?: string | null;
}

function getGeminiClient() {
  if (!isGeminiConfigured()) {
    throw new GeminiConfigError(
      "Gemini API key is not configured on the server. Add GEMINI_API_KEY to your environment variables to enable AI analysis and refinement."
    );
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
}

function getModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("The AI response did not contain a valid JSON object.");
  }

  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
}

function buildContextBlock(context: ResumeContextInput): string {
  const lines: string[] = [];
  if (context.targetRole) lines.push(`Target Job Role: ${context.targetRole}`);
  if (context.targetCompany) lines.push(`Target Company: ${context.targetCompany}`);
  if (context.jobDescription) {
    lines.push(`Target Job Description:\n${context.jobDescription.slice(0, 4000)}`);
  }
  return lines.length > 0
    ? lines.join("\n")
    : "No specific target role or job description was provided. Evaluate for general corporate professional standards.";
}

export async function analyzeResumeWithGemini(
  extractedText: string,
  context: ResumeContextInput
): Promise<ResumeAnalysisReport> {
  const ai = getGeminiClient();
  const wordCount = extractedText.split(/\s+/).filter(Boolean).length;

  const prompt = `You are a senior corporate resume editor and career document analyst for RESUMINT AI.
Your job is to thoroughly analyze the user's EXISTING resume text and produce a factual, structured editorial report.

STRICT RULES:
1. Base EVERY finding strictly on the actual resume text below. Never invent content, metrics, or issues that do not exist in the text.
2. Do NOT compute exaggerated percentage scores or claim guaranteed ATS pass rates.
3. Quote exact short excerpts from the resume when pointing out repetition, unnecessary text, or weak language.
4. If any detail is ambiguous (missing dates, unclear role scope, unverified claim), list it in "flaggedForReview".
5. Respond with ONLY valid JSON matching the exact schema below (no markdown outside JSON, no commentary).

TARGET CONTEXT:
${buildContextBlock(context)}

RESUME TEXT (approx. ${wordCount} words):
"""
${extractedText.slice(0, 32000)}
"""

REQUIRED JSON SCHEMA:
{
  "overallAssessment": {
    "summary": "2-4 sentence candid editorial assessment of the resume",
    "strengths": ["specific strength observed in the resume"],
    "priorityAreas": ["specific priority area requiring editing"],
    "estimatedWordCount": ${wordCount},
    "recommendedLength": "1 page" or "1–2 pages" or "2 pages"
  },
  "repetitiveContent": [
    {
      "id": "rep-1",
      "category": "Duplicate bullet | Repeated skill | Overlapping project | Repeated phrasing | Duplicate achievement",
      "excerpt": "exact repeated text or concept from resume",
      "occurrences": ["Section A", "Section B"],
      "recommendation": "concise recommendation to consolidate or remove"
    }
  ],
  "unnecessaryInformation": [
    {
      "id": "unn-1",
      "section": "section name",
      "excerpt": "exact excerpt",
      "reason": "why this dilutes impact or is unnecessary",
      "recommendation": "what to do"
    }
  ],
  "languageImprovements": [
    {
      "id": "lang-1",
      "section": "section name",
      "issueType": "grammar | spelling | informal | weak | verbose | unclear",
      "original": "exact original sentence or phrase",
      "suggestion": "improved professional rewrite preserving exact factual meaning",
      "explanation": "brief editorial rationale"
    }
  ],
  "structuralImprovements": [
    {
      "id": "str-1",
      "area": "Section order | Heading consistency | Hierarchy | Formatting | Readability",
      "observation": "factual observation",
      "recommendation": "clear action",
      "priority": "high | medium | low"
    }
  ],
  "professionalRelevance": {
    "summary": "factual assessment of how relevant the listed experience, projects, skills, and education are",
    "relevantStrengths": ["specific relevant qualification present in the resume"],
    "missingRoleKeywords": ["only genuinely relevant terms implied by the target role/JD if provided, otherwise empty array"],
    "sectionGuidance": ["guidance on ordering or emphasizing existing content"]
  },
  "atsReadability": {
    "summary": "objective assessment of document readability and text parseability",
    "standardHeadingsCheck": "assessment of whether headings use standard corporate terminology",
    "formattingRisks": ["real risk observed from extracted text, e.g. merged columns, unusual symbols, missing dates"],
    "readabilityObservations": ["factual observation"],
    "disclaimer": "Readability observations evaluate standard document clarity and structure only; no platform can guarantee ATS selection or compatibility across all applicant tracking systems."
  },
  "recommendedChanges": [
    {
      "id": "rec-1",
      "section": "section name",
      "changeType": "remove | refine | reorganize | standardize | flag",
      "description": "concise concrete change",
      "impact": "high | medium | low"
    }
  ],
  "flaggedForReview": [
    {
      "id": "flag-1",
      "section": "section name",
      "excerpt": "unclear or ambiguous excerpt",
      "question": "clarifying question for the candidate"
    }
  ]
}`;

  const response = await ai.models.generateContent({
    model: getModelName(),
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response during resume analysis.");
  }

  const parsed = extractJsonObject(text);
  const validated = analysisReportSchema.parse(parsed);
  return {
    ...validated,
    overallAssessment: {
      ...validated.overallAssessment,
      estimatedWordCount: validated.overallAssessment.estimatedWordCount || wordCount,
    },
  };
}

export async function refineResumeWithGemini(
  extractedText: string,
  analysis: ResumeAnalysisReport | null,
  context: ResumeContextInput
): Promise<RefinedResumeContent> {
  const ai = getGeminiClient();

  const analysisSummary = analysis
    ? JSON.stringify(
        {
          repetitiveContent: analysis.repetitiveContent,
          unnecessaryInformation: analysis.unnecessaryInformation,
          languageImprovements: analysis.languageImprovements,
          structuralImprovements: analysis.structuralImprovements,
          recommendedChanges: analysis.recommendedChanges,
          flaggedForReview: analysis.flaggedForReview,
        },
        null,
        2
      ).slice(0, 12000)
    : "No prior analysis report provided; perform careful professional editing directly.";

  const prompt = `You are a senior corporate resume editor for RESUMINT AI.
Refine the user's EXISTING resume into a polished, concise, accurate, company-ready professional document.

NON-NEGOTIABLE ACCURACY RULES:
1. NEVER fabricate work experience, job titles, companies, degrees, dates, technical skills, certifications, achievements, project details, or performance metrics (NO invented percentages, dollar amounts, or user counts).
2. Preserve EVERY factual detail and original meaning. Do not delete meaningful experience merely to shorten the document.
3. DO remove genuinely duplicated bullet points/sentences, eliminate unnecessary filler explanations, fix grammar/spelling, convert verbose paragraphs into crisp action-oriented bullet points, group existing skills into clean categories, and standardize date formats (e.g., "Jan 2023 – Present" or "2021 – 2024").
4. Only populate sections supported by the original resume. Use empty arrays [] for unsupported sections so no empty sections appear.
5. For every meaningful edit, deletion, correction, or reorganization, add an entry to "changes" mapping the exact "original" excerpt to the "refined" version (use "(Removed duplicate / filler)" for removals) so the user can review and restore any item in Before-and-After Comparison.
6. If any detail was unclear, leave the fact faithful and add a note in "flaggedItems".
7. Respond with ONLY valid JSON matching the exact schema below.

TARGET CONTEXT:
${buildContextBlock(context)}

PRIOR EDITORIAL ANALYSIS:
${analysisSummary}

ORIGINAL RESUME TEXT:
"""
${extractedText.slice(0, 32000)}
"""

REQUIRED JSON SCHEMA:
{
  "structured": {
    "contact": {
      "fullName": "Candidate Name",
      "headline": "optional concise professional title grounded in resume",
      "email": "optional email from resume",
      "phone": "optional phone from resume",
      "location": "optional city/state/country from resume",
      "linkedin": "optional linkedin URL from resume",
      "website": "optional portfolio/website URL from resume",
      "github": "optional github URL from resume"
    },
    "summary": "Concise 2-3 sentence professional summary strictly grounded in facts from the resume (omit if unsupported)",
    "skills": [
      {
        "category": "Category Name (e.g. Languages, Frameworks & Libraries, Tools & Platforms, Core Competencies)",
        "items": ["Skill 1", "Skill 2"]
      }
    ],
    "experience": [
      {
        "id": "exp-1",
        "role": "Exact Role Title",
        "company": "Exact Company Name",
        "location": "optional location",
        "startDate": "standardized start date",
        "endDate": "standardized end date or Present",
        "bullets": ["Concise action-oriented bullet strictly preserving original facts"]
      }
    ],
    "projects": [
      {
        "id": "proj-1",
        "name": "Project Name",
        "role": "optional role",
        "technologies": ["Tech 1"],
        "date": "optional date",
        "link": "optional link",
        "bullets": ["Concise factual bullet"]
      }
    ],
    "education": [
      {
        "id": "edu-1",
        "degree": "Exact Degree",
        "institution": "Exact Institution",
        "location": "optional location",
        "startDate": "optional start date",
        "endDate": "optional end date",
        "details": ["optional factual detail like GPA/honors if present in original"]
      }
    ],
    "certifications": [
      {
        "id": "cert-1",
        "name": "Certification Name",
        "issuer": "optional issuer",
        "date": "optional date"
      }
    ],
    "achievements": [
      {
        "id": "ach-1",
        "title": "Achievement Title",
        "description": "optional concise description",
        "date": "optional date"
      }
    ]
  },
  "changes": [
    {
      "id": "chg-1",
      "section": "Summary | Experience | Projects | Skills | Education | Certifications | Achievements | Structure",
      "changeType": "refined | removed | reorganized | corrected | standardized",
      "original": "exact original excerpt from resume",
      "refined": "refined text or empty string if removed",
      "reason": "brief factual reason for the edit",
      "status": "accepted"
    }
  ],
  "editorNotes": ["brief note on overall improvements applied and accuracy preservation"],
  "flaggedItems": [
    {
      "id": "flag-1",
      "section": "section name",
      "excerpt": "unclear excerpt",
      "question": "what the user should verify"
    }
  ],
  "formatting": {
    "fontScale": "standard",
    "accentColor": "#14243A",
    "showDividers": true
  }
}`;

  const response = await ai.models.generateContent({
    model: getModelName(),
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.15,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response during resume refinement.");
  }

  const parsed = extractJsonObject(text);
  return refinementContentSchema.parse(parsed);
}
