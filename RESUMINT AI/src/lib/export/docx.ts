import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  ShadingType,
  TabStopType,
  TextRun,
} from "docx";
import type {
  ResumeFormattingOptions,
  StructuredResume,
  TemplateId,
} from "@/types/resume";

// A4 dimensions in twips (1 inch = 1440 twips)
const A4_WIDTH = 11906;
const A4_HEIGHT = 16838;
const MARGIN_X = 864; // 0.6 in
const MARGIN_Y = 720; // 0.5 in
const RIGHT_TAB_POS = A4_WIDTH - MARGIN_X * 2;

function cleanHex(hex: string | undefined, fallback = "14243A"): string {
  if (!hex || !/^#[0-9A-Fa-f]{6}$/.test(hex)) return fallback;
  return hex.slice(1).toUpperCase();
}

export async function generateResumeDocxBuffer(
  resume: StructuredResume,
  templateId: TemplateId,
  formatting?: ResumeFormattingOptions
): Promise<Buffer> {
  const isClassic = templateId === "ats-classic";
  const isExecutive = templateId === "modern-executive";

  const fontFamily = isClassic ? "Times New Roman" : "Calibri";
  const accentHex = isClassic ? "182230" : cleanHex(formatting?.accentColor, "14243A");
  const bodyHex = "182230";
  const mutedHex = "667085";
  const dividerHex = isClassic ? "182230" : "D0D5DD";

  const sizeMultiplier =
    formatting?.fontScale === "compact"
      ? 0.92
      : formatting?.fontScale === "spacious"
      ? 1.06
      : 1;

  // docx font sizes are in half-points
  const bodySize = Math.round(20 * sizeMultiplier);
  const smallSize = Math.round(17 * sizeMultiplier);
  const headingSize = Math.round(20 * sizeMultiplier);
  const nameSize = Math.round((isExecutive ? 38 : isClassic ? 34 : 36) * sizeMultiplier);

  const children: Paragraph[] = [];

  const contactParts = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    resume.contact.linkedin,
    resume.contact.github,
    resume.contact.website,
  ]
    .map((v) => (v || "").trim())
    .filter(Boolean);

  // ---------------- HEADER ----------------
  if (isExecutive) {
    children.push(
      new Paragraph({
        shading: { type: ShadingType.CLEAR, color: "auto", fill: accentHex },
        spacing: { before: 0, after: 40 },
        indent: { left: 160, right: 160 },
        children: [
          new TextRun({
            text: resume.contact.fullName.toUpperCase(),
            bold: true,
            size: nameSize,
            font: fontFamily,
            color: "FFFFFF",
          }),
        ],
      })
    );
    if (resume.contact.headline) {
      children.push(
        new Paragraph({
          shading: { type: ShadingType.CLEAR, color: "auto", fill: accentHex },
          spacing: { before: 0, after: 40 },
          indent: { left: 160, right: 160 },
          children: [
            new TextRun({
              text: resume.contact.headline,
              size: bodySize + 1,
              font: fontFamily,
              color: "D9E2F2",
            }),
          ],
        })
      );
    }
    if (contactParts.length > 0) {
      children.push(
        new Paragraph({
          shading: { type: ShadingType.CLEAR, color: "auto", fill: accentHex },
          spacing: { before: 0, after: 200 },
          indent: { left: 160, right: 160 },
          children: [
            new TextRun({
              text: contactParts.join("  |  "),
              size: smallSize,
              font: fontFamily,
              color: "E9EFF8",
            }),
          ],
        })
      );
    }
  } else {
    children.push(
      new Paragraph({
        alignment: isClassic ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { before: 0, after: 40 },
        children: [
          new TextRun({
            text: resume.contact.fullName,
            bold: true,
            size: nameSize,
            font: fontFamily,
            color: isClassic ? bodyHex : accentHex,
          }),
        ],
      })
    );

    if (resume.contact.headline) {
      children.push(
        new Paragraph({
          alignment: isClassic ? AlignmentType.CENTER : AlignmentType.LEFT,
          spacing: { before: 0, after: 40 },
          children: [
            new TextRun({
              text: resume.contact.headline,
              italics: isClassic,
              size: bodySize + 1,
              font: fontFamily,
              color: mutedHex,
            }),
          ],
        })
      );
    }

    if (contactParts.length > 0) {
      children.push(
        new Paragraph({
          alignment: isClassic ? AlignmentType.CENTER : AlignmentType.LEFT,
          spacing: { before: 0, after: 140 },
          border: {
            bottom: {
              style: BorderStyle.SINGLE,
              size: isClassic ? 6 : 12,
              color: isClassic ? bodyHex : accentHex,
              space: 6,
            },
          },
          children: [
            new TextRun({
              text: contactParts.join("  |  "),
              size: smallSize,
              font: fontFamily,
              color: mutedHex,
            }),
          ],
        })
      );
    }
  }

  // ---------------- HELPERS ----------------
  const addSectionHeading = (title: string) => {
    children.push(
      new Paragraph({
        spacing: { before: 180, after: 80 },
        border:
          formatting?.showDividers !== false || isClassic
            ? {
                bottom: {
                  style: BorderStyle.SINGLE,
                  size: isClassic ? 4 : 6,
                  color: dividerHex,
                  space: 3,
                },
              }
            : undefined,
        children: [
          new TextRun({
            text: title.toUpperCase(),
            bold: true,
            size: headingSize,
            font: fontFamily,
            color: isClassic ? bodyHex : accentHex,
          }),
        ],
      })
    );
  };

  const addItemHeader = (title: string, dateStr: string, subtitle?: string) => {
    const runs: TextRun[] = [
      new TextRun({
        text: title,
        bold: true,
        size: bodySize,
        font: fontFamily,
        color: bodyHex,
      }),
    ];
    if (dateStr) {
      runs.push(
        new TextRun({
          text: `\t${dateStr}`,
          size: smallSize,
          font: fontFamily,
          color: mutedHex,
        })
      );
    }
    children.push(
      new Paragraph({
        spacing: { before: 100, after: subtitle ? 20 : 40 },
        tabStops: dateStr
          ? [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }]
          : undefined,
        children: runs,
      })
    );
    if (subtitle) {
      children.push(
        new Paragraph({
          spacing: { before: 0, after: 40 },
          children: [
            new TextRun({
              text: subtitle,
              italics: true,
              size: bodySize - 1,
              font: fontFamily,
              color: mutedHex,
            }),
          ],
        })
      );
    }
  };

  const addBullet = (text: string) => {
    children.push(
      new Paragraph({
        bullet: { level: 0 },
        spacing: { before: 20, after: 25 },
        children: [
          new TextRun({
            text,
            size: bodySize,
            font: fontFamily,
            color: bodyHex,
          }),
        ],
      })
    );
  };

  // ---------------- SUMMARY ----------------
  if (resume.summary?.trim()) {
    addSectionHeading("Professional Summary");
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 80 },
        children: [
          new TextRun({
            text: resume.summary.trim(),
            size: bodySize,
            font: fontFamily,
            color: bodyHex,
          }),
        ],
      })
    );
  }

  // ---------------- SKILLS ----------------
  if (resume.skills.length > 0) {
    addSectionHeading("Technical Skills & Core Competencies");
    for (const group of resume.skills) {
      const itemsText = group.items.filter(Boolean).join(", ");
      if (!itemsText) continue;
      children.push(
        new Paragraph({
          spacing: { before: 25, after: 35 },
          children: [
            ...(group.category
              ? [
                  new TextRun({
                    text: `${group.category}: `,
                    bold: true,
                    size: bodySize,
                    font: fontFamily,
                    color: bodyHex,
                  }),
                ]
              : []),
            new TextRun({
              text: itemsText,
              size: bodySize,
              font: fontFamily,
              color: bodyHex,
            }),
          ],
        })
      );
    }
  }

  // ---------------- EXPERIENCE ----------------
  if (resume.experience.length > 0) {
    addSectionHeading("Work Experience");
    for (const exp of resume.experience) {
      const dateStr = [exp.startDate, exp.endDate].filter(Boolean).join(" – ");
      const sub = [exp.company, exp.location].filter(Boolean).join(" | ");
      addItemHeader(exp.role, dateStr, sub);
      for (const bullet of exp.bullets) {
        addBullet(bullet);
      }
    }
  }

  // ---------------- PROJECTS ----------------
  if (resume.projects.length > 0) {
    addSectionHeading("Projects");
    for (const proj of resume.projects) {
      const title = proj.role ? `${proj.name} — ${proj.role}` : proj.name;
      const techSub =
        proj.technologies && proj.technologies.length > 0
          ? `Technologies: ${proj.technologies.join(", ")}`
          : proj.link || undefined;
      addItemHeader(title, proj.date || "", techSub);
      for (const bullet of proj.bullets) {
        addBullet(bullet);
      }
    }
  }

  // ---------------- EDUCATION ----------------
  if (resume.education.length > 0) {
    addSectionHeading("Education");
    for (const edu of resume.education) {
      const dateStr = [edu.startDate, edu.endDate].filter(Boolean).join(" – ");
      const sub = [edu.institution, edu.location].filter(Boolean).join(" | ");
      addItemHeader(edu.degree, dateStr, sub);
      if (edu.details) {
        for (const detail of edu.details) {
          addBullet(detail);
        }
      }
    }
  }

  // ---------------- CERTIFICATIONS ----------------
  if (resume.certifications.length > 0) {
    addSectionHeading("Certifications");
    for (const cert of resume.certifications) {
      const label = cert.issuer ? `${cert.name} (${cert.issuer})` : cert.name;
      addItemHeader(label, cert.date || "");
    }
  }

  // ---------------- ACHIEVEMENTS ----------------
  if (resume.achievements.length > 0) {
    addSectionHeading("Achievements");
    for (const ach of resume.achievements) {
      const text = ach.description ? `${ach.title}: ${ach.description}` : ach.title;
      addBullet(ach.date ? `${text} (${ach.date})` : text);
    }
  }

  const doc = new Document({
    creator: "RESUMINT AI",
    title: `${resume.contact.fullName} — Resume`,
    sections: [
      {
        properties: {
          page: {
            size: { width: A4_WIDTH, height: A4_HEIGHT },
            margin: {
              top: MARGIN_Y,
              bottom: MARGIN_Y,
              left: MARGIN_X,
              right: MARGIN_X,
            },
          },
        },
        children,
      },
    ],
  });

  return await Packer.toBuffer(doc);
}
