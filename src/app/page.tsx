import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { TOPICS } from "@/lib/rss-sources";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

const topicIcons: Record<string, string> = {
  global: "🌍",
  "local-hk": "🇭🇰",
  technology: "💻",
  sports: "⚽",
  business: "📈",
  science: "🔬",
  entertainment: "🎬",
  health: "🏥",
};

export default async function HomePage() {
  const today = format(new Date(), "yyyy-MM-dd");

  const summaries = await prisma.dailySummary.findMany({
    where: { date: today },
    include: { topic: true },
  });

  const summaryMap = new Map(summaries.map((s) => [s.topic.slug, s]));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold tracking-tight mb-2">
          Today&apos;s Top Stories
        </h2>
        <p className="text-muted text-lg">
          {format(new Date(), "EEEE, MMMM d, yyyy")} — AI-curated top 5 news
          across {TOPICS.length} categories
        </p>
      </div>

      {/* Topic Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TOPICS.map((topic) => {
          const summary = summaryMap.get(topic.slug);
          const hasData = !!summary;
          const articleCount = hasData
            ? JSON.parse(summary.summaryEn).length
            : 0;

          return (
            <Link
              key={topic.slug}
              href={`/${topic.slug}`}
              className="group bg-card-bg border border-card-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all"
            >
              <div className="text-3xl mb-3">
                {topicIcons[topic.slug] || "📰"}
              </div>
              <h3 className="font-semibold text-base group-hover:text-primary transition-colors">
                {topic.name}
              </h3>
              <p className="text-sm text-muted mt-1">{topic.nameZh}</p>
              <div className="mt-4">
                {hasData ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" />
                    {articleCount} stories
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                    <span className="w-1.5 h-1.5 rounded-full bg-muted" />
                    No data yet
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Getting Started Note */}
      {summaries.length === 0 && (
        <div className="mt-10 text-center bg-card-bg border border-card-border rounded-xl p-8">
          <h3 className="font-semibold text-lg mb-2">
            No summaries yet for today
          </h3>
          <p className="text-muted mb-4">
            Click on any topic category above, then use the{" "}
            <strong>Refresh</strong> button to generate AI-powered summaries.
          </p>
          <p className="text-sm text-muted">
            Or trigger a full update via the cron API endpoint.
          </p>
        </div>
      )}
    </div>
  );
}
