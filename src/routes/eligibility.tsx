import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { getScholarship, checkEligibility } from "@/lib/scholarships";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/translate";
import { PageHeader, Notice } from "@/components/shared";

export const Route = createFileRoute("/eligibility")({
  head: () => ({
    meta: [
      { title: "ScholarMate AI — Eligibility Checker" },
      { name: "description", content: "Check your profile against illustrative scholarship criteria." },
      { property: "og:title", content: "ScholarMate AI — Eligibility Checker" },
      { property: "og:description", content: "Check your profile against illustrative scholarship criteria." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EligibilityPage,
});

function EligibilityPage() {
  const t = useT();
  const profile = useApp((s) => s.profile);
  const selectedId = useApp((s) => s.selectedId);
  const scholarship = getScholarship(selectedId);
  const [reasons, setReasons] = useState<string[] | null>(null);

  return (
    <div>
      <PageHeader emoji="✅" title={t("Eligibility Checking Agent")} />

      {!profile ? (
        <Notice kind="warn">{t("Complete your student profile first.")}</Notice>
      ) : !scholarship ? (
        <Notice kind="warn">{t("Select a scholarship first.")}</Notice>
      ) : (
        <div className="card p-6">
          <p className="text-sm text-muted-foreground">
            {t("Selected scholarship")}: <span className="font-semibold text-foreground">{t(scholarship.name)}</span>
          </p>

          <div className="mt-4 grid gap-2 text-sm">
            <div>
              {t("Education Level")}: <span className="font-semibold">{t(profile.level)}</span>
            </div>
            <div>
              {t("Annual Family Income")}: <span className="font-semibold">₹{profile.income.toLocaleString("en-IN")}</span>
            </div>
            <div>
              {t("Academic Percentage")}: <span className="font-semibold">{profile.marks}%</span>
            </div>
            <div>
              {t("Category")}: <span className="font-semibold">{profile.category}</span>
            </div>
          </div>

          <button
            className="btn btn-primary mt-5"
            onClick={() => setReasons(checkEligibility(profile, scholarship))}
          >
            {t("Check My Eligibility")}
          </button>

          {reasons ? (
            <div className="mt-5">
              {reasons.length > 0 ? (
                <>
                  <Notice kind="warn">{t("Some illustrative eligibility conditions do not match.")}</Notice>
                  <ul className="mt-3 space-y-1 text-sm">
                    {reasons.map((r) => (
                      <li key={r}>❌ {t(r)}</li>
                    ))}
                  </ul>
                </>
              ) : (
                <Notice kind="success">
                  {t("Your profile matches the illustrative eligibility checks!")}
                </Notice>
              )}
              <div className="mt-3">
                <Notice kind="info">
                  {t("This is a prototype assessment, not official scholarship approval.")}
                </Notice>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
