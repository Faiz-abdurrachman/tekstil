import { NextResponse } from "next/server";
import { getRecentSpans, summarizeSpans } from "@/ai/observability";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rawLimit = Number(url.searchParams.get("limit") ?? "100");
  const limit = Number.isFinite(rawLimit) ? rawLimit : 100;

  return NextResponse.json({
    ok: true,
    summary: summarizeSpans(),
    spans: getRecentSpans(limit),
  });
}
