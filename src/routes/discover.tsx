import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SCHOLARSHIPS } from "@/lib/scholarships";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/translate";
import { PageHeader, Notice } from "@/components/shared";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "ScholarMate AI — Scholarship Discovery" },
      { name: "description", content: "Find and select scholarship opportunities." },
      { property: "og:title", content: "ScholarMate AI — Scholarship Discovery" },
      { property: "og:description", content: "Find and select scholarship opportunities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscoverPage,
});

function DiscoverPage() {
  const t = useT();
  const [search, setSearch] = useState("");
  const selectedId = useApp((s) => s.selectedId);
  const selectScholarship = useApp((s) => s.selectScholarship);
  const [justSelected, setJustSelected] = useState<string | null>(null);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SCHOLARSHIPS;
    return SCHOLARSHIPS.filter((s) =>
      (s.name + " " + t(s.name)).toLowerCase().includes(q)
    );
  }, [search, t]);

  return (
    <div>
      <PageHeader emoji="🔎" title={t("Scholarship Discovery Agent")} />

      <input
        className="field mb-6 max-w-md"
        placeholder={t("Search scholarships")}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {justSelected ? (
        <div className="mb-4">
          <Notice kind="success">{t("Scholarship selected!")}</Notice>
        </div>
      ) : null}

      <div className="grid gap-4">
        {list.map((s) => {
          const isSelected = selectedId === s.id;
          return (
            <div key={s.id} className={`card card-hover p-6 ${isSelected ? "border-primary" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold">{t(s.name)}</h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="badge">{t("Provider")}: {t(s.provider)}</span>
                    <span className="badge">{t("Education")}: {t(s.level)}</span>
                    <span className="badge badge-accent">
                      {t("Illustrative income limit")}: ₹{s.income.toLocaleString("en-IN")}
                    </span>
                    <span className="badge">
                      {t("Minimum marks")}: {s.marks}%
                    </span>
                    {s.category !== "All" ? <span className="badge">{t("Category")}: {s.category}</span> : null}
                  </div>
                  <div className="mt-3 text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">{t("Documents")}:</span>{" "}
                    {s.documents.join(", ")}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <a href={s.url} target="_blank" rel="noreferrer" className="btn btn-outline">
                    {t("Visit Official Website")}
                  </a>
                  <button
                    className={isSelected ? "btn btn-accent" : "btn btn-primary"}
                    onClick={() => {
                      selectScholarship(s.id);
                      setJustSelected(s.id);
                    }}
                  >
                    {isSelected ? t("✓ Selected") : t("Select Scholarship")}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {list.length === 0 ? <Notice kind="info">{t("No scholarships match your search.")}</Notice> : null}
      </div>
    </div>
  );
}
