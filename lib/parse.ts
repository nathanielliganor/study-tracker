import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { PDFParse } from "pdf-parse";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

// pdfjs-dist tries to load its worker via a dynamic import resolved by the bundler.
// In Next.js/Turbopack the chunk path doesn't match the real file, so we point the
// workerSrc directly at the file on disk as a file:// URL that Node.js can load.
pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
  path.resolve(
    process.cwd(),
    "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs"
  )
).href;

export async function parsePDF(filePath: string): Promise<string> {
  const buffer = fs.readFileSync(filePath);
  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();
  return result.text;
}

export async function parseDOCX(filePath: string): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
}
