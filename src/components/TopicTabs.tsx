"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOPICS_CLIENT } from "@/lib/topics-client";

export default function TopicTabs() {
  const pathname = usePathname();

  return (
    <nav className="border-b border-card-border overflow-x-auto">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex gap-1 min-w-max">
          <Link
            href="/"
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              pathname === "/"
                ? "border-primary text-primary"
                : "border-transparent text-muted hover:text-foreground hover:border-card-border"
            }`}
          >
            Overview
          </Link>
          {TOPICS_CLIENT.map((topic) => (
            <Link
              key={topic.slug}
              href={`/${topic.slug}`}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                pathname === `/${topic.slug}`
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-foreground hover:border-card-border"
              }`}
            >
              {topic.name}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
