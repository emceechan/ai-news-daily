import { z } from "zod";

export const SourceRefSchema = z.object({
  name: z.string(),
  url: z.string(),
  perspective: z.string(),
});

export const ArticleSummarySchema = z.object({
  rank: z.number(),
  title: z.string(),
  summary: z.string(),
  sources: z.array(SourceRefSchema).min(1),
  publishedAt: z.string(),
});

export const SummaryResponseSchema = z.object({
  articles: z.array(ArticleSummarySchema).min(1).max(5),
});

export type SourceRef = z.infer<typeof SourceRefSchema>;
export type ArticleSummary = z.infer<typeof ArticleSummarySchema>;
export type SummaryResponse = z.infer<typeof SummaryResponseSchema>;

export interface RawArticle {
  title: string;
  link: string;
  snippet: string;
  source: string;
  pubDate: string;
}

export interface TopicConfig {
  slug: string;
  name: string;
  nameZh: string;
  feeds: FeedSource[];
}

export interface FeedSource {
  name: string;
  url: string;
}

export interface DailySummaryData {
  id: number;
  topicSlug: string;
  topicName: string;
  topicNameZh: string;
  date: string;
  articles: ArticleSummary[];
  updatedAt: string;
}
