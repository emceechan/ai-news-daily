"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import NewsCard from "@/components/NewsCard";
import RefreshButton from "@/components/RefreshButton";
import LanguageToggle, { useLanguage } from "@/components/LanguageToggle";
import { NewsCardSkeleton } from "@/components/Skeletons";
import { ArticleSummary } from "@/types";

interface TopicData {
  topic: { slug: string; name: string; nameZh: string };
  date: string;
  articlesEn: ArticleSummary[];
  articlesZh: ArticleSummary[];
  updatedAt: string | null;
}

export default function TopicPage() {
  const params = useParams();
  const topicSlug = params.topic as string;
  const { language, setLanguage } = useLanguage();
  const [data, setData] = useState<TopicData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/news/${topicSlug}`);
      if (!res.ok) {
        if (res.status === 404) {
          setError("Topic not found");
        } else {
          setError("Failed to load news");
        }
        return;
      }
      const json = await res.json();
      setData(json);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [topicSlug]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const articles =
    language === "en" ? data?.articlesEn : data?.articlesZh;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {data?.topic.name || topicSlug}
          </h2>
          {data?.topic.nameZh && (
            <p className="text-muted text-sm mt-1">{data.topic.nameZh}</p>
          )}
          {data?.updatedAt && (
            <p className="text-xs text-muted mt-2">
              Last updated:{" "}
              {new Date(data.updatedAt).toLocaleString()}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <LanguageToggle language={language} onToggle={setLanguage} />
          <RefreshButton
            topicSlug={topicSlug}
            onRefreshComplete={fetchData}
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <NewsCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="text-error text-lg font-medium">{error}</p>
          <button
            onClick={fetchData}
            className="mt-4 text-primary hover:text-primary-hover font-medium"
          >
            Try again
          </button>
        </div>
      ) : articles && articles.length > 0 ? (
        <div className="space-y-4">
          {articles.map((article, index) => (
            <NewsCard key={index} article={article} topicSlug={topicSlug} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-card-bg border border-card-border rounded-xl">
          <div className="text-4xl mb-4">📰</div>
          <h3 className="font-semibold text-lg mb-2">No stories yet</h3>
          <p className="text-muted mb-6">
            Click the <strong>Refresh</strong> button above to generate
            today&apos;s AI-powered news summary for this topic.
          </p>
        </div>
      )}
    </div>
  );
}
