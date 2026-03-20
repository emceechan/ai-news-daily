import { NextRequest, NextResponse } from "next/server";
import { runFullPipeline } from "@/lib/news-pipeline";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // 5 minutes for full pipeline

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const expectedToken = `Bearer ${process.env.CRON_SECRET}`;

  if (authHeader !== expectedToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runFullPipeline();

  return NextResponse.json({
    ...result,
    timestamp: new Date().toISOString(),
  });
}
