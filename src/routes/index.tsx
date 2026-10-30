import { createFileRoute, Link } from "@tanstack/react-router";
import heroImage from "@/assets/hero.png";
import { SCHOLARSHIPS } from "@/lib/scholarships";
import { useApp } from "@/lib/store";
import { useT } from "@/lib/translate";
import { Metric, AgentCard } from "@/components/shared";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ScholarMate AI — Dashboard" },
      {
        name: "description",
        content:
          "Discover scholarships, verify documents, check eligibility and prepare applications with applicant-controlled submission.",
      },
      { property: "og:title", content: "ScholarMate AI — Dashboard" },
      {
        property: "og:description",
        content:
          "Discover scholarships, verify documents, check eligibility and prepare applications with applicant-controlled submission.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const t = useT();
  const documents = useApp((s) => s.documents);
  const applications = useApp((s) => s.applications);

  const agents = [
    { emoji: "🔎", title: "Discovery Agent", description: "Find scholarship opportunities." },
    { emoji: "✅", title: "Eligibility Agent", description: "Explain eligibility requirements." },
    { emoji: "📄", title: "Document Agent", description: "Read and check uploaded documents." },
    { emoji: "✍️", title: "Writing Agent", description: "Generate scholarship application drafts." },
    {
      emoji: "🌐",
      title: "Translation Agent",
      description: "Translate the app, drafts and documents into your language.",
    },
    {
      emoji: "🚀",
      title: "Submission Agent",
      description: "Assist with authorized portal submission.",
    },
  ];

  return (
    <div>
      <section className="card dotted-banner overflow-hidden">
        <div className="grid items-center gap-6 p-6 md:grid-cols-2 md:p-8">
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
              🎓 ScholarMate AI
            </h1>
            <p className="mt-2 font-display text-lg font-semibold text-primary">
              {t("Your AI-powered Scholarship Assistant")}
            </p>
            <p className="mt-3 max-w-md text-sm text-muted-foreground">
              {t(
                "Discover scholarships, verify documents, check eligibility and prepare applications with applicant-controlled submission."
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/profile" className="btn btn-primary">
                {t("Get Started")} →
              </Link>
              <Link to="/discover" className="btn btn-outline">
                {t("Discover Scholarships")}
              </Link>
            </div>
          </div>
          <img
            src={heroImage}
            alt="Students studying together"
            width={1600}
            height={640}
            className="hidden rounded-2xl md:block"
          />
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Metric label={t("Scholarships")} value={SCHOLARSHIPS.length} />
        <Metric label={t("Documents Uploaded")} value={documents.length} />
        <Metric label={t("Applications Recorded")} value={applications.length} />
      </div>

      <div className="mt-8">
        <h2 className="font-display text-2xl font-bold">{t("Our AI Agents")}</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <AgentCard key={agent.title} {...agent} />
          ))}
        </div>
      </div>
    </div>
  );
}
