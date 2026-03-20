"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import LanguageToggle, { useLanguage } from "@/components/LanguageToggle";
import MermaidDiagram from "@/components/MermaidDiagram";

interface DetailData {
  rank: number;
  detailEn: string;
  detailZh: string;
}

export default function DetailPage() {
  const params = useParams();
  const router = useRouter();
  const topicSlug = params.topic as string;
  const rank = params.rank as string;
  const { language, setLanguage } = useLanguage();

  const [data, setData] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/news/${topicSlug}/${rank}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Failed to load detail");
        return;
      }
      setData(await res.json());
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [topicSlug, rank]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const detail = data
    ? language === "en"
      ? data.detailEn
      : data.detailZh
    : null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Back navigation + language toggle */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => router.push(`/${topicSlug}`)}
          className="text-sm text-primary hover:text-primary-hover font-medium transition-colors"
        >
          ← Back to {topicSlug}
        </button>
        <LanguageToggle language={language} onToggle={setLanguage} />
      </div>

      {/* Loading state */}
      {loading && (
        <div className="space-y-4 animate-pulse">
          <div className="h-8 bg-card-border rounded w-3/4" />
          <div className="h-4 bg-card-border rounded w-full" />
          <div className="h-4 bg-card-border rounded w-full" />
          <div className="h-4 bg-card-border rounded w-5/6" />
          <div className="h-4 bg-card-border rounded w-full" />
          <div className="h-4 bg-card-border rounded w-2/3" />
          <div className="h-6 bg-card-border rounded w-1/2 mt-6" />
          <div className="h-4 bg-card-border rounded w-full" />
          <div className="h-4 bg-card-border rounded w-full" />
          <div className="h-4 bg-card-border rounded w-4/5" />
          <p className="text-sm text-muted mt-4">
            {language === "en"
              ? "Generating detailed analysis... This may take a moment."
              : "正在生成詳細分析…請稍候。"}
          </p>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="text-center py-12">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={fetchDetail}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors text-sm"
          >
            Retry
          </button>
        </div>
      )}

      {/* Detail content */}
      {detail && !loading && (
        <article className="prose prose-neutral dark:prose-invert max-w-none">
          <ReactMarkdown
            components={{
              code: ({ className, children, ...props }) => {
                const match = /language-(\w+)/.exec(className || "");
                if (match && match[1] === "mermaid") {
                  return <MermaidDiagram chart={String(children).replace(/\n$/, "")} />;
                }
                // Inline code (not inside pre)
                const isInline = !className;
                if (isInline) {
                  return (
                    <code className="text-xs bg-card-bg px-1.5 py-0.5 rounded" {...props}>
                      {children}
                    </code>
                  );
                }
                return (
                  <code className={className} {...props}>
                    {children}
                  </code>
                );
              },
              pre: ({ children, node }) => {
                // Detect if this pre wraps a mermaid code block by checking the child's className
                const child = node?.children?.[0];
                if (
                  child &&
                  child.type === "element" &&
                  child.tagName === "code" &&
                  Array.isArray(child.properties?.className) &&
                  (child.properties.className as string[]).includes("language-mermaid")
                ) {
                  // MermaidDiagram is already rendered by the code component — just pass through
                  return <>{children}</>;
                }
                return (
                  <pre className="text-xs bg-card-bg p-4 rounded-lg overflow-x-auto mb-4">
                    {children}
                  </pre>
                );
              },
              h2: ({ children }) => (
                <h2 className="text-xl font-bold mt-8 mb-3 text-foreground border-b border-card-border pb-2">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-lg font-semibold mt-6 mb-2 text-foreground">
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="text-sm leading-relaxed text-muted mb-4">
                  {children}
                </p>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-foreground">
                  {children}
                </strong>
              ),
              ul: ({ children }) => (
                <ul className="list-disc pl-5 space-y-1 text-sm text-muted mb-4">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal pl-5 space-y-1 text-sm text-muted mb-4">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="leading-relaxed">{children}</li>
              ),
            }}
          >
            {detail}
          </ReactMarkdown>
        </article>
      )}
    </div>
  );
}
