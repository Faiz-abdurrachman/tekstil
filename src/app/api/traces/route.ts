import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  getRecentSpansAcrossInstances,
  summarizeSpansFromList,
} from "@/ai/observability";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorizedForTraces(req: Request, url: URL): boolean {
  const expected = process.env.TRACES_ADMIN_TOKEN?.trim();
  if (!expected) return true; // Open when unset for hackathon demo visibility
  const auth = req.headers.get("authorization") ?? "";
  const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  const provided = bearer || url.searchParams.get("token")?.trim() || "";
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  if (!isAuthorizedForTraces(req, url)) {
    return NextResponse.json(
      { ok: false, error_code: "UNAUTHORIZED", message_id: "Akses /api/traces dibatasi untuk admin." },
      { status: 401 }
    );
  }

  const rawLimit = Number(url.searchParams.get("limit") ?? "100");
  const limit = Number.isFinite(rawLimit) ? rawLimit : 100;
  const { spans, storage_mode } = await getRecentSpansAcrossInstances(limit);

  return NextResponse.json({
    ok: true,
    storage_mode,
    billing_note:
      "Angka est_cost_idr adalah simulasi tarif Paid Tier resmi (ai.google.dev & fal.ai, Des 2026). Pada akun Free Tier Google AI Studio & HuggingFace publik, biaya aktual Rp 0.",
    summary: summarizeSpansFromList(spans),
    spans,
  });
}
