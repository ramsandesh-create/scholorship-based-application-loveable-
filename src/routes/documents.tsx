import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { getScholarship, identifyDocument } from "@/lib/scholarships";
import { useApp, type DocRecord } from "@/lib/store";
import { OCR_CODES, useT } from "@/lib/translate";
import { extractText } from "@/lib/ocr";
import { PageHeader, Notice, Spinner } from "@/components/shared";

export const Route = createFileRoute("/documents")({
  head: () => ({
    meta: [
      { title: "ScholarMate AI — Document Verification" },
      { name: "description", content: "Upload documents, extract text with OCR and match them to the checklist." },
      { property: "og:title", content: "ScholarMate AI — Document Verification" },
      { property: "og:description", content: "Upload documents, extract text with OCR and match them to the checklist." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DocumentsPage,
});

function DocumentsPage() {
  const t = useT();
  const lang = useT.length > 0 ? undefined : undefined; // placeholder no-op
  const documents = useApp((s) => s.documents);
  const addDocuments = useApp((s) => s.addDocuments);
  const selectedId = useApp((s) => s.selectedId);
  const scholarship = getScholarship(selectedId);

  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [results, setResults] = useState<DocRecord[]>([]);
  const [openText, setOpenText] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const ocrCode = OCR_CODES[useLangCode()] ?? "eng";

  const analyze = async () => {
    if (files.length === 0) return;
    setBusy(true);
    const produced: DocRecord[] = [];
    for (const file of files) {
      setProgress(t("Reading") + " " + file.name + "…");
      const text = await extractText(file, ocrCode);
      const type = identifyDocument(text, file.name);
      produced.push({ name: file.name, type, text });
    }
    addDocuments(produced);
    setResults(produced);
    setProgress("");
    setBusy(false);
    setFiles([]);
    if (fileInput.current) fileInput.current.value = "";
  };

  const recognized = documents.map((d) => d.type);

  return (
    <div>
      <PageHeader
        emoji="📄"
        title={t("OCR Document Verification Agent")}
        subtitle={
          ocrCode !== "eng"
            ? t(
                "OCR will try English + your language. Browser OCR downloads the matching language pack automatically."
              )
            : undefined
        }
      />

      <div className="card p-6">
        <label className="label">{t("Upload your documents")} (PDF, PNG, JPG)</label>
        <input
          ref={fileInput}
          type="file"
          multiple
          accept=".pdf,.png,.jpg,.jpeg"
          className="field"
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
        />
        <div className="mt-4">
          {busy ? (
            <Spinner label={progress || t("Analyzing…")} />
          ) : (
            <button className="btn btn-primary" onClick={analyze} disabled={files.length === 0}>
              {t("Analyze Documents")}
            </button>
          )}
        </div>
      </div>

      {results.length > 0 ? (
        <div className="mt-6 grid gap-4">
          {results.map((doc) => (
            <div key={doc.name} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold">{doc.name}</div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {t("Recognized")}:{" "}
                    <span className="badge badge-accent">{t(doc.type)}</span>
                  </div>
                </div>
                <button
                  className="btn btn-outline px-3 py-1.5 text-xs"
                  onClick={() => setOpenText(openText === doc.name ? null : doc.name)}
                >
                  {openText === doc.name ? t("Hide Extracted Text") : t("View Extracted Text")}
                </button>
              </div>
              {openText === doc.name ? (
                <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-secondary p-3 text-xs">
                  {doc.text}
                </pre>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-8">
        <h2 className="font-display text-xl font-bold">{t("Document Checklist")}</h2>
        {scholarship ? (
          <div className="card mt-3 p-5">
            <p className="text-sm text-muted-foreground">
              {t("Selected scholarship")}:{" "}
              <span className="font-semibold text-foreground">{t(scholarship.name)}</span>
            </p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {scholarship.documents.map((required) =>
                recognized.includes(required) ? (
                  <li key={required} className="text-success">
                    ✓ {t(required)} {t("recognized")}
                  </li>
                ) : (
                  <li key={required} className="text-destructive">
                    ✗ {t(required)} {t("missing or not recognized")}
                  </li>
                )
              )}
            </ul>
          </div>
        ) : (
          <div className="mt-3">
            <Notice kind="info">{t("Select a scholarship to see its document checklist.")}</Notice>
          </div>
        )}
      </div>

      <div className="mt-6">
        <Notice kind="warn">
          {t(
            "OCR identifies document text and categories. It does not verify document authenticity or validity."
          )}
        </Notice>
      </div>
    </div>
  );
}

// Read the UI language code reactively.
import { useLang, LANGUAGES } from "@/lib/translate";
function useLangCode(): string {
  return useLang((s) => LANGUAGES[s.lang] ?? "en");
}
