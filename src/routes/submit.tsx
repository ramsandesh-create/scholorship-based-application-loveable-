import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { getScholarship } from "@/lib/scholarships";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/translate";
import { downloadText } from "@/lib/ocr";
import { PageHeader, Notice } from "@/components/shared";

export const Route = createFileRoute("/submit")({
  head: () => ({
    meta: [
      { title: "ScholarMate AI — Review & Submit" },
      { name: "description", content: "Authorize and submit your scholarship application." },
      { property: "og:title", content: "ScholarMate AI — Review & Submit" },
      { property: "og:description", content: "Authorize and submit your scholarship application." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SubmitPage,
});

const STATUSES = [
  "Not submitted",
  "Submitted – confirmation received",
  "Pending verification",
  "Rejected",
];

function SubmitPage() {
  const t = useT();
  const profile = useApp((s) => s.profile);
  const selectedId = useApp((s) => s.selectedId);
  const scholarship = getScholarship(selectedId);
  const draft = useApp((s) => s.draft);
  const draftApproved = useApp((s) => s.draftApproved);
  const addApplication = useApp((s) => s.addApplication);

  const [terms, setTerms] = useState(false);
  const [accuracy, setAccuracy] = useState(false);
  const [authorize, setAuthorize] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  const [reference, setReference] = useState("");
  const [status, setStatus] = useState(STATUSES[0]);
  const [notes, setNotes] = useState("");
  const [finalConfirmation, setFinalConfirmation] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);

  if (!scholarship) {
    return (
      <div>
        <PageHeader emoji="🚀" title={t("Application Review & Submission Agent")} />
        <Notice kind="warn">{t("Select a scholarship first.")}</Notice>
      </div>
    );
  }

  if (!draft) {
    return (
      <div>
        <PageHeader emoji="🚀" title={t("Application Review & Submission Agent")} />
        <Notice kind="warn">{t("Generate your application draft first.")}</Notice>
      </div>
    );
  }

  if (!draftApproved) {
    return (
      <div>
        <PageHeader emoji="🚀" title={t("Application Review & Submission Agent")} />
        <Notice kind="warn">{t("Approve your final draft first.")}</Notice>
      </div>
    );
  }

  const onSaveStatus = () => {
    if (!finalConfirmation) {
      setSaveError(t("Please confirm the actual portal status."));
      return;
    }
    if (
      status === "Submitted – confirmation received" &&
      !reference.trim() &&
      !notes.trim()
    ) {
      setSaveError(t("Enter a reference number or confirmation details."));
      return;
    }
    setSaveError("");
    const id = "SM-" + new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
    addApplication({
      applicationId: id,
      scholarship: scholarship.name,
      student: profile?.name ?? "",
      reference,
      status,
      notes,
      date: new Date().toLocaleString("en-GB").replace(",", ""),
    });
    setSavedId(id);
  };

  return (
    <div>
      <PageHeader emoji="🚀" title={t("Application Review & Submission Agent")} />

      <div className="card p-6">
        <h2 className="font-display text-lg font-bold">{t("Your Application")}</h2>
        <div className="mt-2 text-sm">
          <div>
            {t("Scholarship")}: <span className="font-semibold">{t(scholarship.name)}</span>
          </div>
          <div>
            {t("Applicant")}: <span className="font-semibold">{profile?.name}</span>
          </div>
        </div>
        <button
          className="btn btn-outline mt-4"
          onClick={() => downloadText("Final_Scholarship_Application.txt", draft)}
        >
          {t("Download Approved Application")}
        </button>
      </div>

      <div className="card mt-6 p-6">
        <h2 className="font-display text-lg font-bold">{t("What happens after pressing SEND?")}</h2>
        <div className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {t(
            "1. ScholarMate AI opens the official scholarship website."
          )}
          <br />
          {t("2. You sign in using your own credentials.")}
          <br />
          {t(
            "3. The system assists with preparing application fields and uploading approved documents where supported."
          )}
          <br />
          {t("4. You review all entered information.")}
          <br />
          {t("5. You complete OTP, CAPTCHA or other required verification.")}
          <br />
          {t("6. You personally authorize the final submission.")}
          <br />
          {t(
            "7. The official portal provides a confirmation or application reference number, if successful."
          )}
        </div>
      </div>

      <div className="mt-6">
        <Notice kind="warn">
          {t(
            "This prototype opens the official portal but does not automatically fill or submit third-party websites. Portal-specific integrations are required for that functionality."
          )}
        </Notice>
      </div>

      <div className="card mt-6 p-6">
        <h2 className="font-display text-lg font-bold">{t("User Authorization")}</h2>
        <div className="mt-3 space-y-3 text-sm">
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-0.5 h-4 w-4" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
            {t("I have read and accepted the terms and conditions.")}
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-0.5 h-4 w-4" checked={accuracy} onChange={(e) => setAccuracy(e.target.checked)} />
            {t("I confirm that I have reviewed my application and its information is accurate.")}
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-0.5 h-4 w-4" checked={authorize} onChange={(e) => setAuthorize(e.target.checked)} />
            {t("I authorize ScholarMate AI to open the official portal and assist with application preparation.")}
          </label>
        </div>

        <button
          className="btn btn-primary mt-5"
          disabled={!(terms && accuracy && authorize)}
          onClick={() => setAuthorized(true)}
        >
          🚀 {t("SEND APPLICATION")}
        </button>
      </div>

      {authorized ? (
        <>
          <div className="mt-6">
            <a href={scholarship.url} target="_blank" rel="noreferrer" className="btn btn-accent">
              {t("OPEN OFFICIAL SCHOLARSHIP PORTAL")}
            </a>
          </div>

          <div className="mt-4">
            <Notice kind="warn">
              {t("Complete the application and final submission on the official portal yourself.")}
            </Notice>
          </div>

          <div className="card mt-6 p-6">
            <h2 className="font-display text-lg font-bold">{t("Record Official Submission Result")}</h2>

            {savedId ? (
              <div className="mt-4">
                <Notice kind="success">{t("Application status saved successfully!")}</Notice>
              </div>
            ) : (
              <>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">{t("Official Application Reference Number")}</label>
                    <input className="field" value={reference} onChange={(e) => setReference(e.target.value)} />
                  </div>
                  <div>
                    <label className="label">{t("Current portal status")}</label>
                    <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {t(s)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-4">
                  <label className="label">{t("Portal confirmation details")}</label>
                  <textarea className="field min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
                <label className="mt-4 flex items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4"
                    checked={finalConfirmation}
                    onChange={(e) => setFinalConfirmation(e.target.checked)}
                  />
                  {t(
                    "I personally checked the official portal and confirm that the status entered above is accurate."
                  )}
                </label>
                {saveError ? (
                  <div className="mt-3">
                    <Notice kind="error">{saveError}</Notice>
                  </div>
                ) : null}
                <button className="btn btn-primary mt-4" onClick={onSaveStatus}>
                  {t("Save Application Status")}
                </button>
              </>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
