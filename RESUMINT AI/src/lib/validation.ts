import { z } from "zod";

export const templateIdSchema = z.enum([
  "corporate-professional",
  "ats-classic",
  "modern-executive",
]);

export const formattingOptionsSchema = z.object({
  fontScale: z.enum(["compact", "standard", "spacious"]).default("standard"),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#14243A"),
  showDividers: z.boolean().default(true),
});

export const structuredResumeSchema = z.object({
  contact: z.object({
    fullName: z.string().min(1),
    headline: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    location: z.string().optional(),
    linkedin: z.string().optional(),
    website: z.string().optional(),
    github: z.string().optional(),
  }),
  summary: z.string().optional(),
  skills: z
    .array(
      z.object({
        category: z.string(),
        items: z.array(z.string()),
      })
    )
    .default([]),
  experience: z
    .array(
      z.object({
        id: z.string(),
        role: z.string(),
        company: z.string(),
        location: z.string().optional(),
        startDate: z.string(),
        endDate: z.string(),
        bullets: z.array(z.string()).default([]),
      })
    )
    .default([]),
  projects: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        role: z.string().optional(),
        technologies: z.array(z.string()).optional(),
        date: z.string().optional(),
        link: z.string().optional(),
        bullets: z.array(z.string()).default([]),
      })
    )
    .default([]),
  education: z
    .array(
      z.object({
        id: z.string(),
        degree: z.string(),
        institution: z.string(),
        location: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        details: z.array(z.string()).optional(),
      })
    )
    .default([]),
  certifications: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        issuer: z.string().optional(),
        date: z.string().optional(),
      })
    )
    .default([]),
  achievements: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string().optional(),
        date: z.string().optional(),
      })
    )
    .default([]),
});

export const analysisReportSchema = z.object({
  overallAssessment: z.object({
    summary: z.string(),
    strengths: z.array(z.string()).default([]),
    priorityAreas: z.array(z.string()).default([]),
    estimatedWordCount: z.number().nonnegative().default(0),
    recommendedLength: z.string().default("1–2 pages"),
  }),
  repetitiveContent: z
    .array(
      z.object({
        id: z.string(),
        category: z.string(),
        excerpt: z.string(),
        occurrences: z.array(z.string()).default([]),
        recommendation: z.string(),
      })
    )
    .default([]),
  unnecessaryInformation: z
    .array(
      z.object({
        id: z.string(),
        section: z.string(),
        excerpt: z.string(),
        reason: z.string(),
        recommendation: z.string(),
      })
    )
    .default([]),
  languageImprovements: z
    .array(
      z.object({
        id: z.string(),
        section: z.string(),
        issueType: z
          .enum(["grammar", "spelling", "informal", "weak", "verbose", "unclear"])
          .default("weak"),
        original: z.string(),
        suggestion: z.string(),
        explanation: z.string(),
      })
    )
    .default([]),
  structuralImprovements: z
    .array(
      z.object({
        id: z.string(),
        area: z.string(),
        observation: z.string(),
        recommendation: z.string(),
        priority: z.enum(["high", "medium", "low"]).default("medium"),
      })
    )
    .default([]),
  professionalRelevance: z.object({
    summary: z.string(),
    relevantStrengths: z.array(z.string()).default([]),
    missingRoleKeywords: z.array(z.string()).default([]),
    sectionGuidance: z.array(z.string()).default([]),
  }),
  atsReadability: z.object({
    summary: z.string(),
    standardHeadingsCheck: z.string(),
    formattingRisks: z.array(z.string()).default([]),
    readabilityObservations: z.array(z.string()).default([]),
    disclaimer: z
      .string()
      .default(
        "Readability observations evaluate standard document clarity and structure only; no platform can guarantee ATS selection or compatibility across all applicant tracking systems."
      ),
  }),
  recommendedChanges: z
    .array(
      z.object({
        id: z.string(),
        section: z.string(),
        changeType: z
          .enum(["remove", "refine", "reorganize", "standardize", "flag"])
          .default("refine"),
        description: z.string(),
        impact: z.enum(["high", "medium", "low"]).default("medium"),
      })
    )
    .default([]),
  flaggedForReview: z
    .array(
      z.object({
        id: z.string(),
        section: z.string(),
        excerpt: z.string(),
        question: z.string(),
      })
    )
    .default([]),
});

export const refinementContentSchema = z.object({
  structured: structuredResumeSchema,
  changes: z
    .array(
      z.object({
        id: z.string(),
        section: z.string(),
        changeType: z
          .enum(["refined", "removed", "reorganized", "corrected", "standardized"])
          .default("refined"),
        original: z.string(),
        refined: z.string(),
        reason: z.string(),
        status: z.enum(["accepted", "restored"]).default("accepted"),
      })
    )
    .default([]),
  editorNotes: z.array(z.string()).default([]),
  flaggedItems: z
    .array(
      z.object({
        id: z.string(),
        section: z.string(),
        excerpt: z.string(),
        question: z.string(),
      })
    )
    .default([]),
  formatting: formattingOptionsSchema.optional(),
});

export const updateRefinedPayloadSchema = z.object({
  refinedContent: refinementContentSchema.optional(),
  selectedTemplate: templateIdSchema.optional(),
  markCompleted: z.boolean().optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
});
