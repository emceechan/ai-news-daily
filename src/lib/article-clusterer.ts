import OpenAI from "openai";
import { RawArticle } from "@/types";
import { z } from "zod";

const client = new OpenAI({
  baseURL: "https://models.inference.ai.azure.com",
  apiKey: process.env.GITHUB_TOKEN!,
});

const modelName = process.env.AI_MODEL || "gpt-4o-mini";

const ClusterSchema = z.object({
  clusters: z.array(
    z.object({
      storyId: z.number(),
      headline: z.string(),
      articleIndices: z.array(z.number()),
    })
  ),
});

export interface StoryCluster {
  storyId: number;
  headline: string;
  articles: RawArticle[];
  sourceCount: number;
  uniqueSources: string[];
  recencyScore: number; // hours since most recent article
}

export async function clusterArticles(
  articles: RawArticle[]
): Promise<StoryCluster[]> {
  // Cap articles to stay within GitHub Models' 8000-token input limit
  const maxArticles = 60;
  const trimmedArticles = articles.slice(0, maxArticles);

  const articleList = trimmedArticles
    .map(
      (a, i) =>
        `[${i}] [${a.source}] ${a.title.substring(0, 100)}`
    )
    .join("\n");

  const prompt = `You are a news clustering assistant. Group the following articles into distinct STORIES. Articles about the same event or topic should be grouped together, even if headlines differ.

ARTICLES:
${articleList}

Respond with a JSON object:
{
  "clusters": [
    {
      "storyId": 1,
      "headline": "Brief descriptive headline for this story",
      "articleIndices": [0, 5, 12]
    }
  ]
}

Rules:
- Each article index should appear in exactly ONE cluster
- Articles about the same event/topic from different sources go in the same cluster
- Every article must be assigned to a cluster (even single-article clusters)
- The headline should describe the story, not copy any single article title
- Return ONLY valid JSON`;

  const response = await client.chat.completions.create({
    model: modelName,
    messages: [
      {
        role: "system",
        content: "You are a news clustering assistant. Group related articles together. Always respond with valid JSON only.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.1,
    max_tokens: 3000,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Empty clustering response");
  }

  const parsed = JSON.parse(content);
  const validated = ClusterSchema.parse(parsed);

  // Build StoryCluster objects with metadata
  const now = Date.now();
  const clusters: StoryCluster[] = validated.clusters.map((cluster) => {
    const clusterArticles = cluster.articleIndices
      .filter((i) => i >= 0 && i < trimmedArticles.length)
      .map((i) => trimmedArticles[i]);

    const uniqueSources = [...new Set(clusterArticles.map((a) => a.source))];

    // Recency: hours since the most recent article in the cluster
    const mostRecentMs = Math.max(
      ...clusterArticles.map((a) => new Date(a.pubDate).getTime())
    );
    const recencyHours = Math.max(0, (now - mostRecentMs) / (1000 * 60 * 60));

    return {
      storyId: cluster.storyId,
      headline: cluster.headline,
      articles: clusterArticles,
      sourceCount: uniqueSources.length,
      uniqueSources,
      recencyScore: recencyHours,
    };
  });

  // Sort by: source count (desc) → recency (asc, lower = more recent)
  clusters.sort((a, b) => {
    // Primary: more sources = higher rank
    if (b.sourceCount !== a.sourceCount) return b.sourceCount - a.sourceCount;
    // Secondary: more recent = higher rank
    return a.recencyScore - b.recencyScore;
  });

  return clusters;
}
