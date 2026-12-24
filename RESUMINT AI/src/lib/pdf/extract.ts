import { extractText, getDocumentProxy } from "unpdf";
import { MAX_FILE_SIZE_BYTES } from "@/lib/constants";

export class PdfExtractionError extends Error {
  code:
    | "INVALID_TYPE"
    | "FILE_TOO_LARGE"
    | "PASSWORD_PROTECTED"
    | "CORRUPTED"
    | "EMPTY_TEXT";

  constructor(
    code: PdfExtractionError["code"],
    message: string
  ) {
    super(message);
    this.name = "PdfExtractionError";
    this.code = code;
  }
}

export interface PdfExtractionResult {
  text: string;
  pageCount: number;
  wordCount: number;
}

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\u00A0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .trim();
}

export function validatePdfHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  // Standard PDF files begin with "%PDF-" (0x25 0x50 0x44 0x46 0x2D)
  const header = new TextDecoder("ascii").decode(bytes.subarray(0, 1024));
  return header.includes("%PDF-");
}

export async function extractPdfTextFromBuffer(
  buffer: ArrayBuffer | Uint8Array
): Promise<PdfExtractionResult> {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);

  if (bytes.length === 0) {
    throw new PdfExtractionError(
      "CORRUPTED",
      "The uploaded file is empty and cannot be processed."
    );
  }

  if (bytes.length > MAX_FILE_SIZE_BYTES) {
    throw new PdfExtractionError(
      "FILE_TOO_LARGE",
      "File exceeds the maximum allowed size of 10 MB."
    );
  }

  if (!validatePdfHeader(bytes)) {
    throw new PdfExtractionError(
      "INVALID_TYPE",
      "The uploaded file is not a valid PDF document. Please export your resume as a PDF and try again."
    );
  }

  // Copy bytes so PDF.js worker transfer never mutates caller buffer
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);

  let pdfProxy;
  try {
    pdfProxy = await getDocumentProxy(copy);
  } catch (err) {
    const message = err instanceof Error ? err.message.toLowerCase() : "";
    const name = err instanceof Error ? err.name.toLowerCase() : "";
    if (
      name.includes("password") ||
      message.includes("password") ||
      message.includes("encrypted")
    ) {
      throw new PdfExtractionError(
        "PASSWORD_PROTECTED",
        "This PDF is password-protected. Please remove the password protection before uploading."
      );
    }
    throw new PdfExtractionError(
      "CORRUPTED",
      "This PDF appears to be corrupted or unreadable. Please re-export the document and upload again."
    );
  }

  try {
    const result = await extractText(pdfProxy, { mergePages: false });
    const pages = Array.isArray(result.text) ? result.text : [String(result.text ?? "")];
    const combined = normalizeExtractedText(pages.join("\n\n"));
    const wordCount = combined ? combined.split(/\s+/).filter(Boolean).length : 0;

    if (!combined || combined.length < 30 || wordCount < 10) {
      throw new PdfExtractionError(
        "EMPTY_TEXT",
        "No selectable text could be extracted from this PDF. If this is a scanned image PDF, please upload a text-based PDF exported from Word, Google Docs, or LaTeX."
      );
    }

    return {
      text: combined,
      pageCount: result.totalPages || pages.length,
      wordCount,
    };
  } catch (err) {
    if (err instanceof PdfExtractionError) {
      throw err;
    }
    const message = err instanceof Error ? err.message.toLowerCase() : "";
    if (message.includes("password") || message.includes("encrypted")) {
      throw new PdfExtractionError(
        "PASSWORD_PROTECTED",
        "This PDF is password-protected. Please remove the password protection before uploading."
      );
    }
    throw new PdfExtractionError(
      "CORRUPTED",
      "Unable to extract text from this PDF document. It may be corrupted or use an unsupported encoding."
    );
  } finally {
    try {
      await pdfProxy?.destroy();
    } catch {
      // Ignore cleanup errors
    }
  }
}
