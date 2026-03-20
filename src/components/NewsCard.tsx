"use client";

import { useState } from "react";
import Link from "next/link";
import { ArticleSummary } from "@/types";

interface NewsCardProps {
  article: ArticleSummary;
  topicSlug: string;
}

export default function NewsCard({ article, topicSlug }: NewsCardProps) {
  const [expanded, setExpanded] = useState(false);
  const sourceCount = article.sources?.length || 0;

  return (
    <article className="bg-card-bg border border-card-border rounded-xl p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">
          {article.rank}
        </div>
        <div className="flex-1 min-w-0">
          {/* Source badges & date */}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            {sourceCount > 0 ? (
              article.sources.slice(0, 4).map((src, i) => (
                <a
                  key={i}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-2.5 py-0.5 text-xs font-medium bg-badge-bg text-badge-text rounded-full hover:opacity-80 transition-opacity"
                >
                  {src.name}
                </a>
              ))
            ) : (
              <span className="inline-block px-2.5 py-0.5 text-xs font-medium bg-badge-bg text-badge-text rounded-full">
                Unknown
              </span>
            )}
            {sourceCount > 4 && (
              <span className="text-xs text-muted">+{sourceCount - 4} more</span>
            )}
            {article.publishedAt && (
              <span className="text-xs text-muted">
                {formatDate(article.publishedAt)}
              </span>
            )}
          </div>

          {/* Title — links to detail page */}
          <h3 className="font-semibold text-base mb-2 leading-snug">
            <Link
              href={`/${topicSlug}/${article.rank}`}
              className="hover:text-primary transition-colors"
            >
              {article.title}
            </Link>
          </h3>

          {/* Synthesized summary */}
          <p className="text-sm text-muted leading-relaxed">{article.summary}</p>

          {/* Read full analysis link */}
          <Link
            href={`/${topicSlug}/${article.rank}`}
            className="inline-block mt-2 text-xs text-primary hover:text-primary-hover font-medium transition-colors"
          >
            Read full analysis →
          </Link>

          {/* Source perspectives (expandable) */}
          {sourceCount > 0 && (
            <div className="mt-3">
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-xs text-primary hover:text-primary-hover font-medium transition-colors"
              >
                {expanded
                  ? "Hide perspectives ▲"
                  : `View ${sourceCount} source perspective${sourceCount > 1 ? "s" : ""} ▼`}
              </button>

              {expanded && (
                <div className="mt-2 space-y-2 border-l-2 border-primary/20 pl-3">
                  {article.sources.map((src, i) => (
                    <div key={i} className="text-sm">
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary hover:text-primary-hover"
                      >
                        {src.name} →
                      </a>
                      {src.perspective && (
                        <span className="text-muted ml-1">
                          {src.perspective}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}
