import { NextResponse } from "next/server";
import { FABRIC_ID_REGEX } from "@/lib/security";
import { getFabricById, incrementFabricScan } from "@/lib/storage";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!FABRIC_ID_REGEX.test(id)) {
    return NextResponse.json(
      { ok: false, message_id: "Format kode kain tidak valid." },
      { status: 400 }
    );
  }
  const fabric = await getFabricById(id);
  if (!fabric) {
    return NextResponse.json(
      { ok: false, message_id: "Kain tidak ditemukan." },
      { status: 404 }
    );
  }

  const url = new URL(req.url);
  const src = url.searchParams.get("src");
  if (src === "qr_gallery" || src === "wa_link") {
    await incrementFabricScan(id);
  }

  return NextResponse.json({ ok: true, fabric });
}
