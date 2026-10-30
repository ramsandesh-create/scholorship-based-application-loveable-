import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useApp, emptyProfile, type Profile } from "@/lib/store";
import { useT } from "@/lib/translate";
import { PageHeader, Notice } from "@/components/shared";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "ScholarMate AI — Student Profile" },
      { name: "description", content: "Build your student profile for scholarship applications." },
      { property: "og:title", content: "ScholarMate AI — Student Profile" },
      { property: "og:description", content: "Build your student profile for scholarship applications." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

const LEVELS = ["Undergraduate", "Postgraduate"];
const CATEGORIES = ["General", "SC", "ST", "OBC", "EWS", "Other"];

function ProfilePage() {
  const t = useT();
  const profile = useApp((s) => s.profile);
  const saveProfile = useApp((s) => s.saveProfile);
  const [form, setForm] = useState<Profile>(profile ?? emptyProfile);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: value }));
  };

  const onSave = () => {
    saveProfile(form);
    setSaved(true);
  };

  return (
    <div>
      <PageHeader emoji="👤" title={t("Student Profile")} />

      {saved ? (
        <div className="mb-4">
          <Notice kind="success">{t("Student profile saved!")}</Notice>
        </div>
      ) : null}

      <div className="card p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">{t("Full Name")}</label>
            <input className="field" value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div>
            <label className="label">{t("Email")}</label>
            <input className="field" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div>
            <label className="label">{t("Phone Number")}</label>
            <input className="field" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div>
            <label className="label">{t("Education Level")}</label>
            <select className="field" value={form.level} onChange={(e) => set("level", e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {t(l)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t("Course")}</label>
            <input className="field" value={form.course} onChange={(e) => set("course", e.target.value)} />
          </div>
          <div>
            <label className="label">{t("College Name")}</label>
            <input className="field" value={form.college} onChange={(e) => set("college", e.target.value)} />
          </div>
          <div>
            <label className="label">{t("Category")}</label>
            <select className="field" value={form.category} onChange={(e) => set("category", e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t("Annual Family Income")} (₹)</label>
            <input
              className="field"
              type="number"
              min={0}
              step={10000}
              value={form.income}
              onChange={(e) => set("income", Number(e.target.value))}
            />
          </div>
          <div>
            <label className="label">{t("Academic Percentage")} (%)</label>
            <input
              className="field"
              type="number"
              min={0}
              max={100}
              step={0.1}
              value={form.marks}
              onChange={(e) => set("marks", Number(e.target.value))}
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="label">{t("Your Genuine Achievements")}</label>
          <textarea
            className="field min-h-24"
            value={form.achievements}
            onChange={(e) => set("achievements", e.target.value)}
          />
        </div>
        <div className="mt-4">
          <label className="label">{t("Your Career Goal")}</label>
          <textarea
            className="field min-h-24"
            value={form.goal}
            onChange={(e) => set("goal", e.target.value)}
          />
        </div>

        <div className="mt-6">
          <button className="btn btn-primary" onClick={onSave}>
            {t("Save Profile")}
          </button>
        </div>
      </div>
    </div>
  );
}
