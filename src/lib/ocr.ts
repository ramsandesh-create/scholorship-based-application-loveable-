/**
 * Browser-side document text extraction.
 * PDFs: text layer via pdf.js; scanned pages are rendered and OCR'd with Tesseract.
 * Images: OCR directly with Tesseract.
 * Everything is dynamically imported so SSR never touches these libraries.
 */

export async function ocrImage(image: Blob | string, lang = "eng"): Promise<string> {
  const { default: Tesseract } = await import("tesseract.js");
  const result = await Tesseract.recognize(image, lang);
  return result.data.text;
}

async function pdfToText(file: File, ocrLang: string): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  const data = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data }).promise;
  let text = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => ("str" in item ? item.str : "")).join(" ");
    if (pageText.trim()) {
      text += pageText + "\n";
      continue;
    }
    // Scanned page: render at 2x and OCR it.
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (blob) text += (await ocrImage(blob, ocrLang)) + "\n";
  }
  return text;
}

export async function extractText(file: File, ocrLang = "eng"): Promise<string> {
  try {
    if (file.name.toLowerCase().endsWith(".pdf")) {
      return await pdfToText(file, ocrLang);
    }
    return await ocrImage(file, ocrLang);
  } catch (e) {
    return `OCR ERROR: ${e instanceof Error ? e.message : String(e)}`;
  }
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
