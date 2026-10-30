import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { LANG_NAMES, LANGUAGES, translateText, useT } from "@/lib/translate";
import { downloadText } from "@/lib/ocr";
import { PageHeader, Notice, Spinner } from "@/components/shared";

export const Route = createFileRoute("/translator")({
  head: () => ({
    meta: [
      { title: "ScholarMate AI — Translator" },
      { name: "description", content: "Translate text, drafts and document text between languages." },
      { property: "og:title", content: "ScholarMate AI — Translator" },
      { property: "og:description", content: "Translate text, drafts and document text between languages." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TranslatorPage,
});

function TranslatorPage() {
  const t = useT();
  const draft = useApp((s) => s.draft);
  const documents = useApp((s) => s.documents);

  const [sourceName, setSourceName] = useState("Auto-detect");
  const [targetName, setTargetName] = useState(LANG_NAMES[0]);
  const [choice, setChoice] = useState("paste");
  const [docName, setDocName] = useState(documents[0]?.name ?? "");
  const [inputText, setInputText] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);

  const draftOption = draft.trim() ? "draft" : null;

  const sourceText = (() => {
    if (choice === "draft" && draftOption) return draft;
    if (choice === "document" && docName) return documents.find((d) => d.name === docName)?.text ?? "";
    return inputText;
  })();

  const onTranslate = async () => {
    if (!sourceText.trim()) return;
    setBusy(true);
    const src = sourceName === "Auto-detect" ? "auto" : LANGUAGES[sourceName] ?? "auto";
    const out = await translateText(sourceText, LANGUAGES[targetName] ?? "en", src);
    setOutput(out);
    setBusy(false);
  };

  return (
    <div>
      <PageHeader
        emoji="🌐"
        title={t("Translation Agent")}
        subtitle={t(
          "Translate any text, your application draft or scanned document text into the language you need. You can also write in your own language and translate to English for the application."
        )}
      />

      <div className="card p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">{t("From")}</label>
            <select className="field" value={sourceName} onChange={(e) => setSourceName(e.target.value)}>
              <option value="Auto-detect">{t("Auto-detect")}</option>
              {LANG_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t("To")}</label>
            <select className="field" value={targetName} onChange={(e) => setTargetName(e.target.value)}>
              {LANG_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="label">{t("Text source")}</label>
          <select
            className="field"
            value={choice}
            onChange={(e) => setChoice(e.target.value)}
          >
            <option value="paste">{t("Type / paste text")}</option>
            {draftOption ? <option value="draft">{t("My application draft")}</option> : null}
            {documents.map((d) => (
              <option key={d.name} value={`document:${d.name}`}>
                {t("Document")}: {d.name}
              </option>
            ))}
          </select>
          {choice.startsWith("document:") && docName !== choice.slice(9) ? setDocName(choice.slice(9)) : null}
        </div>

        {choice === "paste" ? (
          <div className="mt-4">
            <label className="label">{t("Enter text")}</label>
            <textarea
              className="field min-h-[220px]"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>
        ) : (
          <div className="mt-4">
            <label className="label">{t("Text to translate")}</label>
            <textarea className="field min-h-[220px]" value={sourceText} readOnly />
          </div>
        )}

        <div className="mt-4">
          {busy ? (
            <Spinner label={t("Translating...")} />
          ) : (
            <button className="btn btn-primary" onClick={onTranslate} disabled={!sourceText.trim()}>
              {t("Translate")}
            </button>
          )}
        </div>

        {output ? (
          <div className="mt-6 border-t pt-5">
            <h2 className="font-display text-lg font-bold">{t("Translation")}</h2>
            <textarea className="field mt-2 min-h-[240px]" value={output} readOnly />
            <button
              className="btn btn-outline mt-3"
              onClick={() => downloadText("ScholarMate_Translation.txt", output)}
            >
              ⬇️ {t("Download Translation")}
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-6">
        <Notice kind="warn">
          {t(
            "Machine translation can contain errors. Do not rely on it for legal or official wording. Always verify before submission."
          )}
        </Notice>
      </div>
    </div>
  );
}
