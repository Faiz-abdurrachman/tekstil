import { NextResponse } from "next/server";
import { getFabricById, incrementFabricScan } from "@/lib/storage";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const fabric = getFabricById(id);
  if (!fabric) {
    return NextResponse.json(
      { ok: false, message_id: "Kain tidak ditemukan." },
      { status: 404 }
    );
  }

  const url = new URL(req.url);
  const src = url.searchParams.get("src");
  if (src === "qr_gallery" || src === "wa_link") {
    incrementFabricScan(id);
  }

  return NextResponse.json({ ok: true, fabric });
}
