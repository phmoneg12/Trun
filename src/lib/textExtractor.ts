import * as cheerio from "cheerio";
import { execFile } from "child_process";
import { promisify } from "util";
import crypto from "crypto";
import os from "os";
import fs from "fs/promises";

const execFileAsync = promisify(execFile);

/**
 * Extract text from PDF buffer using pdftotext (poppler-utils)
 */
export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const tmpId = crypto.randomUUID();
  const tmpPath = `${os.tmpdir()}/codebuff-pdf-${tmpId}.pdf`;

  try {
    await fs.writeFile(tmpPath, buffer);
    const { stdout } = await execFileAsync("pdftotext", [tmpPath, "-"], {
      timeout: 30000,
      maxBuffer: 10 * 1024 * 1024,
    });
    return stdout.trim() || "(No extractable text found in PDF)";
  } catch (error: unknown) {
    const msg = (error as Error).message;
    if (msg.includes("ENOENT") || msg.includes("not found")) {
      throw new Error("PDF extraction requires 'pdftotext' (poppler-utils). Install it with: sudo apt-get install poppler-utils");
    }
    console.error("pdftotext failed:", error);
    throw new Error(`Failed to extract text from PDF: ${msg}`);
  } finally {
    await fs.unlink(tmpPath).catch(() => {});
  }
}

/**
 * Extract text from DOCX buffer using mammoth
 */
export async function extractTextFromDOCX(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

/**
 * Extract text from a plain text buffer
 */
export function extractTextFromTXT(buffer: Buffer): string {
  return buffer.toString("utf-8");
}

/**
 * Detect file type from filename and extract text accordingly
 */
export async function extractTextFromFile(
  buffer: Buffer,
  filename: string
): Promise<string> {
  const ext = filename.toLowerCase().split(".").pop() || "";

  switch (ext) {
    case "pdf":
      return extractTextFromPDF(buffer);
    case "docx":
      return extractTextFromDOCX(buffer);
    case "txt":
    case "md":
    case "csv":
    case "json":
    case "xml":
    case "html":
    case "htm":
      return extractTextFromTXT(buffer);
    default:
      // Try as text for unknown extensions
      return extractTextFromTXT(buffer);
  }
}

/**
 * Check if a file type is supported
 */
export function isSupportedFileType(filename: string): boolean {
  const supported = ["pdf", "docx", "txt", "md", "csv", "json", "xml", "html", "htm"];
  const ext = filename.toLowerCase().split(".").pop() || "";
  return supported.includes(ext);
}

/**
 * Get a human-readable file type label
 */
export function getFileTypeLabel(filename: string): string {
  const ext = filename.toLowerCase().split(".").pop() || "";
  const labels: Record<string, string> = {
    pdf: "PDF Document",
    docx: "Word Document",
    txt: "Text File",
    md: "Markdown",
    csv: "CSV Spreadsheet",
    json: "JSON Data",
    xml: "XML Document",
    html: "HTML Page",
    htm: "HTML Page",
  };
  return labels[ext] || `${ext.toUpperCase()} File`;
}

/**
 * Scrape text content from a URL
 */
export async function extractTextFromURL(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch URL: ${response.status} ${response.statusText}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  // Remove unwanted elements
  $("script, style, nav, footer, header, aside, iframe, noscript, svg, form").remove();

  // Extract main content - prefer article or main tags, fallback to body
  let text = "";
  const mainContent = $("article, main, [role='main'], .content, .post-content, #content").first();
  
  if (mainContent.length > 0) {
    text = mainContent.text();
  } else {
    text = $("body").text();
  }

  // Clean up whitespace
  text = text
    .replace(/\s+/g, " ")
    .replace(/\n\s*\n/g, "\n")
    .trim();

  if (!text) {
    throw new Error("No content could be extracted from the URL");
  }

  return text;
}
