import { prisma } from "./prisma";
import { fetchTopicArticles } from "./rss-fetcher";
import { clusterArticles } from "./article-clusterer";
import { summarizeClusters, translateSummaries } from "./ai-summarizer";
import { TOPICS } from "./rss-sources";
import { format } from "date-fns";

export async function runPipelineForTopic(topicSlug: string): Promise<boolean> {
  const topicConfig = TOPICS.find((t) => t.slug === topicSlug);
  if (!topicConfig) {
    console.error(`Topic not found: ${topicSlug}`);
    return false;
  }

  const today = format(new Date(), "yyyy-MM-dd");

  try {
    console.log(`[Pipeline] Fetching articles for "${topicConfig.name}"...`);
    const articles = await fetchTopicArticles(topicConfig);
    console.log(`[Pipeline] Found ${articles.length} articles`);

    if (articles.length === 0) {
      console.warn(`[Pipeline] No articles found for "${topicConfig.name}"`);
      return false;
    }

    console.log(`[Pipeline] Stage 1: Clustering ${articles.length} articles into stories...`);
    const clusters = await clusterArticles(articles);
    console.log(`[Pipeline] Found ${clusters.length} story clusters`);
    console.log(`[Pipeline] Top stories by source coverage: ${clusters.slice(0, 5).map(c => `"${c.headline}" (${c.sourceCount} sources)`).join(", ")}`);

    console.log(`[Pipeline] Stage 2: Generating English summaries for top 5...`);
    const summaryEn = await summarizeClusters(clusters);

    console.log(`[Pipeline] Stage 3: Translating to Traditional Chinese...`);
    const summaryZh = await translateSummaries(summaryEn);

    // Get or create topic in DB
    const topic = await prisma.topic.upsert({
      where: { slug: topicSlug },
      update: {},
      create: {
        slug: topicConfig.slug,
        name: topicConfig.name,
        nameZh: topicConfig.nameZh,
      },
    });

    // Upsert daily summary
    await prisma.dailySummary.upsert({
      where: {
        topicId_date: {
          topicId: topic.id,
          date: today,
        },
      },
      update: {
        summaryEn: JSON.stringify(summaryEn),
        summaryZh: JSON.stringify(summaryZh),
      },
      create: {
        topicId: topic.id,
        date: today,
        summaryEn: JSON.stringify(summaryEn),
        summaryZh: JSON.stringify(summaryZh),
      },
    });

    console.log(`[Pipeline] ✓ Saved summary for "${topicConfig.name}" (${today})`);
    return true;
  } catch (error) {
    console.error(`[Pipeline] Error processing "${topicConfig.name}":`, error);
    return false;
  }
}

export async function runFullPipeline(): Promise<{
  success: string[];
  failed: string[];
}> {
  const success: string[] = [];
  const failed: string[] = [];

  for (const topic of TOPICS) {
    const ok = await runPipelineForTopic(topic.slug);
    if (ok) {
      success.push(topic.slug);
    } else {
      failed.push(topic.slug);
    }
  }

  console.log(
    `[Pipeline] Complete. Success: ${success.length}, Failed: ${failed.length}`
  );
  return { success, failed };
}
