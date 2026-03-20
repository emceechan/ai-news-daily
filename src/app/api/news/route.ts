import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TOPICS } from "@/lib/rss-sources";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export async function GET() {
  const today = format(new Date(), "yyyy-MM-dd");

  const summaries = await prisma.dailySummary.findMany({
    where: { date: today },
    include: { topic: true },
  });

  const summaryMap = new Map(summaries.map((s) => [s.topic.slug, s]));

  const topics = TOPICS.map((t) => {
    const summary = summaryMap.get(t.slug);
    return {
      slug: t.slug,
      name: t.name,
      nameZh: t.nameZh,
      hasData: !!summary,
      updatedAt: summary?.updatedAt?.toISOString() || null,
    };
  });

  return NextResponse.json({ date: today, topics });
}
