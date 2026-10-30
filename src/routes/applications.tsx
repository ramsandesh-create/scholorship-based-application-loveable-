import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/translate";
import { PageHeader, Notice } from "@/components/shared";

export const Route = createFileRoute("/applications")({
  head: () => ({
    meta: [
      { title: "ScholarMate AI — My Applications" },
      { name: "description", content: "Track the scholarship applications you have recorded." },
      { property: "og:title", content: "ScholarMate AI — My Applications" },
      { property: "og:description", content: "Track the scholarship applications you have recorded." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ApplicationsPage,
});

function ApplicationsPage() {
  const t = useT();
  const applications = useApp((s) => s.applications);

  return (
    <div>
      <PageHeader emoji="📚" title={t("My Scholarship Applications")} />

      {applications.length === 0 ? (
        <Notice kind="info">{t("No applications recorded yet.")}</Notice>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3">{t("Application ID")}</th>
                <th className="px-4 py-3">{t("Scholarship")}</th>
                <th className="px-4 py-3">{t("Student")}</th>
                <th className="px-4 py-3">{t("Reference")}</th>
                <th className="px-4 py-3">{t("Status")}</th>
                <th className="px-4 py-3">{t("Date")}</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a.applicationId} className="border-b last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{a.applicationId}</td>
                  <td className="px-4 py-3">{a.scholarship}</td>
                  <td className="px-4 py-3">{a.student}</td>
                  <td className="px-4 py-3">{a.reference || "—"}</td>
                  <td className="px-4 py-3">{a.status}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{a.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
