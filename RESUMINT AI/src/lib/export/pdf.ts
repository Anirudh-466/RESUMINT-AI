import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import type {
  ResumeFormattingOptions,
  StructuredResume,
  TemplateId,
} from "@/types/resume";

// A4 dimensions in points (72 pt/in)
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;

function hexToRgb(hex: string | undefined, fallback: RGB): RGB {
  if (!hex || !/^#[0-9A-Fa-f]{6}$/.test(hex)) return fallback;
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return rgb(r, g, b);
}

/**
 * Maps Unicode typography characters to WinAnsi-safe equivalents so pdf-lib's
 * standard embedded fonts never throw encoding errors while keeping clean text.
 */
function safeText(input: string | undefined | null): string {
  if (!input) return "";
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u2022\u25CF\u25AA\u25E6]/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/\u2192/g, "->")
    .replace(/\t/g, "  ")
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, "");
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const cleaned = safeText(text).trim();
  if (!cleaned) return [];

  const paragraphs = cleaned.split("\n");
  const allLines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let currentLine = "";

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) {
          allLines.push(currentLine);
          currentLine = word;
        } else {
          // Single very long token (e.g. URL): hard split
          let chunk = "";
          for (const char of word) {
            if (font.widthOfTextAtSize(chunk + char, fontSize) <= maxWidth) {
              chunk += char;
            } else {
              if (chunk) allLines.push(chunk);
              chunk = char;
            }
          }
          currentLine = chunk;
        }
      }
    }
    if (currentLine) allLines.push(currentLine);
  }

  return allLines;
}

export async function generateResumePdfBytes(
  resume: StructuredResume,
  templateId: TemplateId,
  formatting?: ResumeFormattingOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`${safeText(resume.contact.fullName)} — Resume`);
  pdfDoc.setAuthor(safeText(resume.contact.fullName));
  pdfDoc.setProducer("RESUMINT AI");
  pdfDoc.setCreator("RESUMINT AI");

  const isClassic = templateId === "ats-classic";
  const isExecutive = templateId === "modern-executive";

  const regularFont = await pdfDoc.embedFont(
    isClassic ? StandardFonts.TimesRoman : StandardFonts.Helvetica
  );
  const boldFont = await pdfDoc.embedFont(
    isClassic ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold
  );
  const italicFont = await pdfDoc.embedFont(
    isClassic ? StandardFonts.TimesRomanItalic : StandardFonts.HelveticaOblique
  );

  const scaleFactor =
    formatting?.fontScale === "compact"
      ? 0.92
      : formatting?.fontScale === "spacious"
      ? 1.07
      : 1;

  const primaryColor = isClassic
    ? rgb(0.09, 0.13, 0.19)
    : hexToRgb(formatting?.accentColor, rgb(20 / 255, 36 / 255, 58 / 255));
  const bodyColor = rgb(24 / 255, 34 / 255, 48 / 255);
  const mutedColor = rgb(102 / 255, 112 / 255, 133 / 255);
  const dividerColor = rgb(210 / 255, 217 / 255, 226 / 255);
  const showDividers = formatting?.showDividers !== false;

  const marginX = isClassic ? 46 : 48;
  const marginTop = 44;
  const marginBottom = 46;
  const contentWidth = PAGE_WIDTH - marginX * 2;

  const fontSizeBody = 9.4 * scaleFactor;
  const lineHeightBody = 13.4 * scaleFactor;
  const fontSizeSmall = 8.4 * scaleFactor;
  const fontSizeSection = (isExecutive ? 9.5 : 9.8) * scaleFactor;
  const fontSizeItemTitle = 9.8 * scaleFactor;
  const fontSizeName = (isExecutive ? 21 : isClassic ? 18.5 : 20) * scaleFactor;

  let page: PDFPage = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - marginTop;

  const addNewPage = () => {
    page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    y = PAGE_HEIGHT - marginTop;
  };

  const ensureSpace = (needed: number) => {
    if (y - needed < marginBottom) {
      addNewPage();
    }
  };

  // ---------------- HEADER ----------------
  const contactParts = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    resume.contact.linkedin,
    resume.contact.github,
    resume.contact.website,
  ]
    .map((v) => safeText(v).trim())
    .filter(Boolean);

  if (isExecutive) {
    // Modern Executive: restrained navy top band
    const headerHeight = resume.contact.headline ? 84 : 68;
    page.drawRectangle({
      x: 0,
      y: PAGE_HEIGHT - headerHeight,
      width: PAGE_WIDTH,
      height: headerHeight,
      color: primaryColor,
    });
    page.drawText(safeText(resume.contact.fullName).toUpperCase(), {
      x: marginX,
      y: PAGE_HEIGHT - 34,
      size: fontSizeName,
      font: boldFont,
      color: rgb(1, 1, 1),
    });
    let hy = PAGE_HEIGHT - 50;
    if (resume.contact.headline) {
      page.drawText(safeText(resume.contact.headline), {
        x: marginX,
        y: hy,
        size: 10.2 * scaleFactor,
        font: regularFont,
        color: rgb(0.84, 0.89, 0.96),
      });
      hy -= 16;
    }
    if (contactParts.length > 0) {
      const contactLine = contactParts.join("  |  ");
      const wrapped = wrapText(contactLine, regularFont, fontSizeSmall, contentWidth);
      for (const line of wrapped.slice(0, 2)) {
        page.drawText(line, {
          x: marginX,
          y: hy,
          size: fontSizeSmall,
          font: regularFont,
          color: rgb(0.9, 0.93, 0.98),
        });
        hy -= 11;
      }
    }
    y = PAGE_HEIGHT - headerHeight - 22;
  } else if (isClassic) {
    // ATS Classic: centered plain standard header
    const nameText = safeText(resume.contact.fullName);
    const nameWidth = boldFont.widthOfTextAtSize(nameText, fontSizeName);
    page.drawText(nameText, {
      x: (PAGE_WIDTH - nameWidth) / 2,
      y: y - fontSizeName + 4,
      size: fontSizeName,
      font: boldFont,
      color: bodyColor,
    });
    y -= fontSizeName + 4;

    if (resume.contact.headline) {
      const hl = safeText(resume.contact.headline);
      const hlWidth = italicFont.widthOfTextAtSize(hl, 10 * scaleFactor);
      page.drawText(hl, {
        x: Math.max(marginX, (PAGE_WIDTH - hlWidth) / 2),
        y,
        size: 10 * scaleFactor,
        font: italicFont,
        color: mutedColor,
      });
      y -= 14;
    }

    if (contactParts.length > 0) {
      const wrapped = wrapText(
        contactParts.join("  |  "),
        regularFont,
        fontSizeSmall,
        contentWidth
      );
      for (const line of wrapped) {
        const lw = regularFont.widthOfTextAtSize(line, fontSizeSmall);
        page.drawText(line, {
          x: Math.max(marginX, (PAGE_WIDTH - lw) / 2),
          y,
          size: fontSizeSmall,
          font: regularFont,
          color: mutedColor,
        });
        y -= 11.5;
      }
    }
    y -= 4;
    page.drawLine({
      start: { x: marginX, y },
      end: { x: PAGE_WIDTH - marginX, y },
      thickness: 0.9,
      color: bodyColor,
    });
    y -= 14;
  } else {
    // Corporate Professional: left-aligned navy header with accent divider
    page.drawText(safeText(resume.contact.fullName), {
      x: marginX,
      y: y - fontSizeName + 5,
      size: fontSizeName,
      font: boldFont,
      color: primaryColor,
    });
    y -= fontSizeName + 3;

    if (resume.contact.headline) {
      page.drawText(safeText(resume.contact.headline), {
        x: marginX,
        y,
        size: 10.2 * scaleFactor,
        font: regularFont,
        color: mutedColor,
      });
      y -= 14;
    }

    if (contactParts.length > 0) {
      const wrapped = wrapText(
        contactParts.join("  |  "),
        regularFont,
        fontSizeSmall,
        contentWidth
      );
      for (const line of wrapped) {
        page.drawText(line, {
          x: marginX,
          y,
          size: fontSizeSmall,
          font: regularFont,
          color: mutedColor,
        });
        y -= 11.5;
      }
    }
    y -= 4;
    page.drawLine({
      start: { x: marginX, y },
      end: { x: PAGE_WIDTH - marginX, y },
      thickness: 1.4,
      color: primaryColor,
    });
    y -= 15;
  }

  // ---------------- HELPERS ----------------
  const drawSectionHeading = (title: string) => {
    ensureSpace(46);
    y -= 8;
    const text = safeText(title).toUpperCase();
    page.drawText(text, {
      x: marginX,
      y,
      size: fontSizeSection,
      font: boldFont,
      color: isClassic ? bodyColor : primaryColor,
    });
    y -= 4;
    if (showDividers || isClassic) {
      page.drawLine({
        start: { x: marginX, y },
        end: { x: PAGE_WIDTH - marginX, y },
        thickness: isClassic ? 0.65 : isExecutive ? 1.1 : 0.85,
        color: isClassic ? bodyColor : dividerColor,
      });
    }
    y -= 12;
  };

  const drawBullet = (text: string) => {
    const bulletIndent = 11;
    const maxW = contentWidth - bulletIndent;
    const lines = wrapText(text, regularFont, fontSizeBody, maxW);
    if (lines.length === 0) return;

    ensureSpace(lines.length * lineHeightBody + 2);
    page.drawText("-", {
      x: marginX + 1,
      y,
      size: fontSizeBody,
      font: boldFont,
      color: isClassic ? bodyColor : primaryColor,
    });
    for (const line of lines) {
      ensureSpace(lineHeightBody);
      page.drawText(line, {
        x: marginX + bulletIndent,
        y,
        size: fontSizeBody,
        font: regularFont,
        color: bodyColor,
      });
      y -= lineHeightBody;
    }
    y -= 1.5;
  };

  const drawTitleWithDate = (title: string, dateText: string, subtitle?: string) => {
    ensureSpace(subtitle ? 30 : 18);
    const cleanDate = safeText(dateText);
    const dateWidth = cleanDate
      ? regularFont.widthOfTextAtSize(cleanDate, fontSizeSmall)
      : 0;
    const titleMaxW = contentWidth - (dateWidth > 0 ? dateWidth + 12 : 0);
    const titleLines = wrapText(title, boldFont, fontSizeItemTitle, titleMaxW);

    titleLines.forEach((line, idx) => {
      page.drawText(line, {
        x: marginX,
        y,
        size: fontSizeItemTitle,
        font: boldFont,
        color: bodyColor,
      });
      if (idx === 0 && cleanDate) {
        page.drawText(cleanDate, {
          x: PAGE_WIDTH - marginX - dateWidth,
          y,
          size: fontSizeSmall,
          font: regularFont,
          color: mutedColor,
        });
      }
      y -= 12.6 * scaleFactor;
    });

    if (subtitle) {
      const subLines = wrapText(subtitle, italicFont, fontSizeBody - 0.3, contentWidth);
      for (const sline of subLines) {
        page.drawText(sline, {
          x: marginX,
          y,
          size: fontSizeBody - 0.3,
          font: italicFont,
          color: mutedColor,
        });
        y -= 12.2 * scaleFactor;
      }
    }
  };

  // ---------------- SUMMARY ----------------
  if (resume.summary?.trim()) {
    drawSectionHeading("Professional Summary");
    const lines = wrapText(resume.summary, regularFont, fontSizeBody, contentWidth);
    for (const line of lines) {
      ensureSpace(lineHeightBody);
      page.drawText(line, {
        x: marginX,
        y,
        size: fontSizeBody,
        font: regularFont,
        color: bodyColor,
      });
      y -= lineHeightBody;
    }
    y -= 4;
  }

  // ---------------- SKILLS ----------------
  if (resume.skills.length > 0) {
    drawSectionHeading("Technical Skills & Core Competencies");
    for (const group of resume.skills) {
      const itemsText = group.items.map((i) => safeText(i).trim()).filter(Boolean).join(", ");
      if (!itemsText) continue;
      const catLabel = safeText(group.category).trim();
      const prefix = catLabel ? `${catLabel}: ` : "";
      const prefixWidth = prefix ? boldFont.widthOfTextAtSize(prefix, fontSizeBody) : 0;

      const fullCombined = `${prefix}${itemsText}`;
      const wrapped = wrapText(fullCombined, regularFont, fontSizeBody, contentWidth);
      ensureSpace(wrapped.length * lineHeightBody + 2);

      wrapped.forEach((line, idx) => {
        ensureSpace(lineHeightBody);
        if (idx === 0 && prefix && line.startsWith(prefix)) {
          page.drawText(prefix, {
            x: marginX,
            y,
            size: fontSizeBody,
            font: boldFont,
            color: bodyColor,
          });
          page.drawText(line.slice(prefix.length), {
            x: marginX + prefixWidth,
            y,
            size: fontSizeBody,
            font: regularFont,
            color: bodyColor,
          });
        } else {
          page.drawText(line, {
            x: marginX,
            y,
            size: fontSizeBody,
            font: regularFont,
            color: bodyColor,
          });
        }
        y -= lineHeightBody;
      });
      y -= 1.5;
    }
    y -= 3;
  }

  // ---------------- EXPERIENCE ----------------
  if (resume.experience.length > 0) {
    drawSectionHeading("Work Experience");
    for (const exp of resume.experience) {
      const dateStr = [exp.startDate, exp.endDate].filter(Boolean).join(" - ");
      const subParts = [exp.company, exp.location].filter(Boolean).join(" | ");
      drawTitleWithDate(exp.role, dateStr, subParts);
      for (const bullet of exp.bullets) {
        drawBullet(bullet);
      }
      y -= 6;
    }
  }

  // ---------------- PROJECTS ----------------
  if (resume.projects.length > 0) {
    drawSectionHeading("Projects");
    for (const proj of resume.projects) {
      const title = proj.role ? `${proj.name} - ${proj.role}` : proj.name;
      const techSub =
        proj.technologies && proj.technologies.length > 0
          ? `Technologies: ${proj.technologies.join(", ")}`
          : proj.link || undefined;
      drawTitleWithDate(title, proj.date || "", techSub);
      for (const bullet of proj.bullets) {
        drawBullet(bullet);
      }
      y -= 6;
    }
  }

  // ---------------- EDUCATION ----------------
  if (resume.education.length > 0) {
    drawSectionHeading("Education");
    for (const edu of resume.education) {
      const dateStr = [edu.startDate, edu.endDate].filter(Boolean).join(" - ");
      const subParts = [edu.institution, edu.location].filter(Boolean).join(" | ");
      drawTitleWithDate(edu.degree, dateStr, subParts);
      if (edu.details && edu.details.length > 0) {
        for (const detail of edu.details) {
          drawBullet(detail);
        }
      }
      y -= 5;
    }
  }

  // ---------------- CERTIFICATIONS ----------------
  if (resume.certifications.length > 0) {
    drawSectionHeading("Certifications");
    for (const cert of resume.certifications) {
      const text = cert.issuer ? `${cert.name} (${cert.issuer})` : cert.name;
      drawTitleWithDate(text, cert.date || "");
      y -= 2;
    }
  }

  // ---------------- ACHIEVEMENTS ----------------
  if (resume.achievements.length > 0) {
    drawSectionHeading("Achievements");
    for (const ach of resume.achievements) {
      const label = ach.description ? `${ach.title}: ${ach.description}` : ach.title;
      const suffix = ach.date ? ` (${ach.date})` : "";
      drawBullet(`${label}${suffix}`);
    }
  }

  return await pdfDoc.save();
}
