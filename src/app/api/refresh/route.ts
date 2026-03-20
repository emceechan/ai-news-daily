import { NextRequest, NextResponse } from "next/server";
import { runPipelineForTopic } from "@/lib/news-pipeline";
import { TOPICS } from "@/lib/rss-sources";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";

// In-memory rate limit tracker
const lastRefresh = new Map<string, number>();
const RATE_LIMIT_MS = 60 * 60 * 1000; // 1 hour

export async function POST(request: NextRequest) {
  const body = await request.json();
  const topicSlug = body.topic;

  if (!topicSlug || !TOPICS.find((t) => t.slug === topicSlug)) {
    return NextResponse.json(
      { error: "Invalid or missing topic" },
      { status: 400 }
    );
  }

  // Rate limiting
  const lastTime = lastRefresh.get(topicSlug) || 0;
  const now = Date.now();
  if (now - lastTime < RATE_LIMIT_MS) {
    const remainingMs = RATE_LIMIT_MS - (now - lastTime);
    const remainingMin = Math.ceil(remainingMs / 60000);
    return NextResponse.json(
      {
        error: `Rate limited. Try again in ${remainingMin} minutes.`,
        retryAfterMinutes: remainingMin,
      },
      { status: 429 }
    );
  }

  lastRefresh.set(topicSlug, now);

  const success = await runPipelineForTopic(topicSlug);

  if (!success) {
    lastRefresh.delete(topicSlug); // Allow retry on failure
    return NextResponse.json(
      { error: "Failed to generate summary" },
      { status: 500 }
    );
  }

  // Return updated data
  const today = format(new Date(), "yyyy-MM-dd");
  const topic = await prisma.topic.findUnique({ where: { slug: topicSlug } });
  const summary = topic
    ? await prisma.dailySummary.findUnique({
        where: { topicId_date: { topicId: topic.id, date: today } },
      })
    : null;

  return NextResponse.json({
    success: true,
    updatedAt: summary?.updatedAt?.toISOString() || new Date().toISOString(),
  });
}
