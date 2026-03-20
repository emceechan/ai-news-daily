import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TOPICS } from "@/lib/rss-sources";
import { format } from "date-fns";
import { ArticleSummary } from "@/types";
import { generateDetail } from "@/lib/detail-generator";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ topic: string; rank: string }> }
) {
  try {
    const { topic: topicSlug, rank: rankStr } = await params;

    const rank = parseInt(rankStr, 10);
    if (isNaN(rank) || rank < 1 || rank > 5) {
      return NextResponse.json({ error: "Invalid rank (1-5)" }, { status: 400 });
    }

    const topicConfig = TOPICS.find((t) => t.slug === topicSlug);
    if (!topicConfig) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }

    const date = request.nextUrl.searchParams.get("date") || format(new Date(), "yyyy-MM-dd");

    const topic = await prisma.topic.findUnique({ where: { slug: topicSlug } });
    if (!topic) {
      return NextResponse.json({ error: "No data for this topic" }, { status: 404 });
    }

    const summary = await prisma.dailySummary.findUnique({
      where: { topicId_date: { topicId: topic.id, date } },
    });
    if (!summary) {
      return NextResponse.json({ error: "No summary for this date" }, { status: 404 });
    }

    // Check if detail already cached
    const existing = await prisma.articleDetail.findUnique({
      where: { dailySummaryId_rank: { dailySummaryId: summary.id, rank } },
    });

    if (existing) {
      return NextResponse.json({
        rank,
        detailEn: existing.detailEn,
        detailZh: existing.detailZh,
      });
    }

    // Generate on-demand
    const articlesEn: ArticleSummary[] = JSON.parse(summary.summaryEn);
    const article = articlesEn.find((a) => a.rank === rank);
    if (!article) {
      return NextResponse.json({ error: "Article not found at this rank" }, { status: 404 });
    }

    const { detailEn, detailZh } = await generateDetail(article);

    // Cache in DB (upsert to handle race conditions)
    await prisma.articleDetail.upsert({
      where: { dailySummaryId_rank: { dailySummaryId: summary.id, rank } },
      update: { detailEn, detailZh },
      create: {
        dailySummaryId: summary.id,
        rank,
        detailEn,
        detailZh,
      },
    });

    return NextResponse.json({ rank, detailEn, detailZh });
  } catch (error) {
    console.error("Detail API error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
