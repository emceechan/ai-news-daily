import OpenAI from "openai";
import { RawArticle, ArticleSummary, SummaryResponseSchema } from "@/types";
import { StoryCluster } from "./article-clusterer";

// GitHub Models — free for GitHub users, OpenAI-compatible API
const client = new OpenAI({
  baseURL: "https://models.inference.ai.azure.com",
  apiKey: process.env.GITHUB_TOKEN!,
});

const modelName = process.env.AI_MODEL || "gpt-4o-mini";

function buildSummaryPrompt(clusters: StoryCluster[]): string {
  // Take top 5 clusters (already sorted by source count + recency)
  const top5 = clusters.slice(0, 5);

  const clusterList = top5
    .map((cluster, rank) => {
      // Limit to 4 articles per cluster to stay within token budget
      const articleDetails = cluster.articles
        .slice(0, 4)
        .map(
          (a) =>
            `    - [${a.source}] ${a.title.substring(0, 100)}\n      URL: ${a.link}\n      Snippet: ${(a.snippet || "").substring(0, 120)}`
        )
        .join("\n");

      return `STORY ${rank + 1}: "${cluster.headline}" (${cluster.sourceCount} sources: ${cluster.uniqueSources.join(", ")})\n${articleDetails}`;
    })
    .join("\n\n");

  return `You are a senior news editor. Below are the top 5 news stories of the day, already ranked by importance (stories covered by more sources rank higher). For each story, write a synthesized summary and describe each source's unique perspective.

${clusterList}

Respond with a JSON object in this exact format:
{
  "articles": [
    {
      "rank": 1,
      "title": "Concise headline for the story",
      "summary": "2-3 sentence synthesized summary. Highlight key facts and significance.",
      "sources": [
        {
          "name": "Source Name",
          "url": "original article URL from this source",
          "perspective": "1-sentence unique angle"
        }
      ],
      "publishedAt": "most recent publication date among sources"
    }
  ]
}

Rules:
- Keep the ranking order as provided (Story 1 = rank 1, etc.)
- Keep summaries concise (2-3 sentences)
- Keep perspectives to 1 sentence each
- Preserve original URLs exactly as provided
- Write in English
- Return ONLY valid JSON, no markdown`;
}

function buildTranslatePrompt(englishSummaries: ArticleSummary[]): string {
  return `Translate the following JSON news summaries into Traditional Chinese (繁體中文). Translate the title, summary, and each source's perspective field into natural Traditional Chinese. Keep everything else (rank, source names, URLs, publishedAt) exactly the same. Return valid JSON only.

${JSON.stringify({ articles: englishSummaries }, null, 2)}

Return the translated JSON in the exact same structure. Do NOT change rank, source name, URLs, or publishedAt. Only translate: title, summary, and perspective fields.`;
}

export async function summarizeClusters(
  clusters: StoryCluster[]
): Promise<ArticleSummary[]> {
  if (clusters.length === 0) return [];

  const prompt = buildSummaryPrompt(clusters);

  const response = await client.chat.completions.create({
    model: modelName,
    messages: [
      {
        role: "system",
        content:
          "You are a multi-source news analysis assistant. Your job is to identify major stories covered by multiple outlets and synthesize different perspectives. Always respond with valid JSON only.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.3,
    max_tokens: 4000,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Empty response from GitHub Models");
  }

  const parsed = JSON.parse(content);
  const validated = SummaryResponseSchema.parse(parsed);
  return validated.articles;
}

export async function translateSummaries(
  englishSummaries: ArticleSummary[]
): Promise<ArticleSummary[]> {
  if (englishSummaries.length === 0) return [];

  // Split into batches of 5 to stay within token limits
  const batchSize = 5;
  const results: ArticleSummary[] = [];

  for (let i = 0; i < englishSummaries.length; i += batchSize) {
    const batch = englishSummaries.slice(i, i + batchSize);
    const prompt = buildTranslatePrompt(batch);

    const response = await client.chat.completions.create({
      model: modelName,
      messages: [
        {
          role: "system",
          content:
            "You are a professional translator specializing in news content. Translate accurately into Traditional Chinese (繁體中文). Always respond with valid JSON only.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
      max_tokens: 4000,
      response_format: { type: "json_object" },
    });

    const translatedContent = response.choices[0]?.message?.content;
    if (!translatedContent) {
      throw new Error("Empty translation response from GitHub Models");
    }

    const parsed = JSON.parse(translatedContent);
    const validated = SummaryResponseSchema.parse(parsed);
    results.push(...validated.articles);
  }

  return results;
}
