import RSSParser from "rss-parser";
import { RawArticle, TopicConfig } from "@/types";

const parser = new RSSParser({
  timeout: 15000,
  headers: {
    "User-Agent": "AI-News-Aggregator/1.0",
  },
});

export async function fetchFeed(
  feedUrl: string,
  sourceName: string
): Promise<RawArticle[]> {
  try {
    const feed = await parser.parseURL(feedUrl);
    return (feed.items || []).slice(0, 20).map((item) => ({
      title: item.title?.trim() || "Untitled",
      link: item.link || "",
      snippet:
        item.contentSnippet?.slice(0, 300) ||
        item.content?.slice(0, 300) ||
        item.summary?.slice(0, 300) ||
        "",
      source: sourceName,
      pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
    }));
  } catch (error) {
    console.error(`Failed to fetch feed ${feedUrl}:`, error);
    return [];
  }
}

export async function fetchTopicArticles(
  topic: TopicConfig
): Promise<RawArticle[]> {
  const results = await Promise.allSettled(
    topic.feeds.map((feed) => fetchFeed(feed.url, feed.name))
  );

  const articles: RawArticle[] = [];
  for (const result of results) {
    if (result.status === "fulfilled") {
      articles.push(...result.value);
    }
  }

  // Deduplicate by similar titles (simple approach: lowercase + remove punctuation)
  const seen = new Set<string>();
  const deduped = articles.filter((article) => {
    const key = article.title
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fff]/g, "")
      .slice(0, 60);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Sort by date (newest first)
  deduped.sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );

  return deduped;
}
