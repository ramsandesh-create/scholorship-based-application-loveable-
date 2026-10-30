import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { getScholarship, generateDraft } from "@/lib/scholarships";
import { useApp } from "@/lib/store";
import { LANG_NAMES, LANGUAGES, translateText, useT } from "@/lib/translate";
import { downloadText } from "@/lib/ocr";
import { PageHeader, Notice } from "@/components/shared";

export const Route = createFileRoute("/writer")({
  head: () => ({
    meta: [
      { title: "ScholarMate AI — AI Application Writer" },
      { name: "description", content: "Generate, review and approve your scholarship application draft." },
      { property: "og:title", content: "ScholarMate AI — AI Application Writer" },
      { property: "og:description", content: "Generate, review and approve your scholarship application draft." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WriterPage,
});

function WriterPage() {
  const t = useT();
  const profile = useApp((s) => s.profile);
  const selectedId = useApp((s) => s.selectedId);
  const scholarship = getScholarship(selectedId);
  const draft = useApp((s) => s.draft);
  const setDraft = useApp((s) => s.setDraft);
  const draftApproved = useApp((s) => s.draftApproved);
  const setDraftApproved = useApp((s) => s.setDraftApproved);
  const translatedDraft = useApp((s) => s.translatedDraft);
  const setTranslatedDraft = useApp((s) => s.setTranslatedDraft);

  const [targetLang, setTargetLang] = useState("English");
  const [translating, setTranslating] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [approveError, setApproveError] = useState("");

  if (!profile) {
    return (
      <div>
        <PageHeader emoji="✍️" title={t("AI Application Writing Agent")} />
        <Notice kind="warn">{t("Complete your profile first.")}</Notice>
      </div>
    );
  }

  if (!scholarship) {
    return (
      <div>
        <PageHeader emoji="✍️" title={t("AI Application Writing Agent")} />
        <Notice kind="warn">{t("Select a scholarship first.")}</Notice>
      </div>
    );
  }

  const onGenerate = () => {
    setDraft(generateDraft(profile, scholarship));
    setTranslatedDraft("");
    setDraftApproved(false);
    setApproveError("");
  };

  const onTranslateDraft = async () => {
    setTranslating(true);
    const out = await translateText(draft, LANGUAGES[targetLang] ?? "en", "en");
    setTranslatedDraft(out);
    setTranslating(false);
  };

  const onApprove = () => {
    if (!reviewed) {
      setApproveError(t("Review and approve the draft first."));
      return;
    }
    setApproveError("");
    setDraftApproved(true);
  };

  return (
    <div>
      <PageHeader
        emoji="✍️"
        title={t("AI Application Writing Agent")}
        subtitle={`${t("Selected scholarship")}: ${t(scholarship.name)}`}
      />

      <button className="btn btn-primary" onClick={onGenerate}>
        {t("Generate Final Draft")}
      </button>

      {draft ? (
        <div className="mt-6">
          <h2 className="font-display text-xl font-bold">{t("Review Your Application")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t(
              "The official draft stays in English (most portals require it). Use the translation below to understand it in your language."
            )}
          </p>

          <textarea
            className="field mt-3 min-h-[420px] font-mono text-sm leading-relaxed"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setDraftApproved(false);
            }}
          />

          <button className="btn btn-outline mt-3" onClick={() => downloadText("ScholarMate_Final_Draft.txt", draft)}>
            ⬇️ {t("Download Final Draft")}
          </button>

          <details className="card mt-5 p-5" open>
            <summary className="cursor-pointer font-display font-bold">🌐 {t("Translate this draft to understand it")}</summary>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <div>
                <label className="label">{t("Translate draft into")}</label>
                <select className="field" value={targetLang} onChange={(e) => setTargetLang(e.target.value)}>
                  {LANG_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <button className="btn btn-accent" onClick={onTranslateDraft} disabled={translating}>
                {translating ? t("Translating...") : t("Translate Draft")}
              </button>
            </div>
            {translatedDraft ? (
              <div className="mt-4">
                <label className="label">{t("Translated draft (for your understanding only)")}</label>
                <textarea className="field min-h-[280px]" value={translatedDraft} readOnly />
                <button
                  className="btn btn-outline mt-3"
                  onClick={() => downloadText("ScholarMate_Translated_Draft.txt", translatedDraft)}
                >
                  ⬇️ {t("Download Translated Copy")}
                </button>
              </div>
            ) : null}
          </details>

          <div className="card mt-5 p-5">
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-[oklch(0.42_0.085_168)]"
                checked={reviewed}
                onChange={(e) => setReviewed(e.target.checked)}
              />
              {t("I have reviewed the draft and confirm that all information is accurate.")}
            </label>

            <button className="btn btn-primary mt-4" onClick={onApprove}>
              {t("Approve Final Draft")}
            </button>
            {approveError ? (
              <div className="mt-3">
                <Notice kind="error">{approveError}</Notice>
              </div>
            ) : null}
            {draftApproved ? (
              <div className="mt-3">
                <Notice kind="success">{t("Draft approved! Proceed to Review & Submit.")}</Notice>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
