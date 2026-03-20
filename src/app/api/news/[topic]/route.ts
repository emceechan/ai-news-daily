import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TOPICS } from "@/lib/rss-sources";
import { format } from "date-fns";
import { ArticleSummary } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ topic: string }> }
) {
  const { topic: topicSlug } = await params;
  const topicConfig = TOPICS.find((t) => t.slug === topicSlug);
  if (!topicConfig) {
    return NextResponse.json({ error: "Topic not found" }, { status: 404 });
  }

  const searchParams = request.nextUrl.searchParams;
  const date = searchParams.get("date") || format(new Date(), "yyyy-MM-dd");

  const topic = await prisma.topic.findUnique({
    where: { slug: topicSlug },
  });

  if (!topic) {
    return NextResponse.json({
      topic: {
        slug: topicConfig.slug,
        name: topicConfig.name,
        nameZh: topicConfig.nameZh,
      },
      date,
      articlesEn: [],
      articlesZh: [],
      updatedAt: null,
    });
  }

  const summary = await prisma.dailySummary.findUnique({
    where: {
      topicId_date: {
        topicId: topic.id,
        date,
      },
    },
  });

  if (!summary) {
    return NextResponse.json({
      topic: {
        slug: topicConfig.slug,
        name: topicConfig.name,
        nameZh: topicConfig.nameZh,
      },
      date,
      articlesEn: [],
      articlesZh: [],
      updatedAt: null,
    });
  }

  const articlesEn: ArticleSummary[] = JSON.parse(summary.summaryEn);
  const articlesZh: ArticleSummary[] = JSON.parse(summary.summaryZh);

  return NextResponse.json({
    topic: {
      slug: topicConfig.slug,
      name: topicConfig.name,
      nameZh: topicConfig.nameZh,
    },
    date,
    articlesEn,
    articlesZh,
    updatedAt: summary.updatedAt.toISOString(),
  });
}
