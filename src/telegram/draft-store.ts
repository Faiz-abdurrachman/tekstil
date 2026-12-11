import fs from "fs";
import os from "os";
import path from "path";
import type { CornerPoint, DyeType, GarmentModelType, MotifStatus } from "@/core/types";

export interface TelegramFabricDraft {
  draft_id: string;
  chat_id: number;
  awaiting_edit: boolean;
  length_cm: number;
  width_cm: number;
  price_idr: number;
  dye_type: DyeType;
  motif_name: string;
  motif_status: MotifStatus;
  ai_motif_confidence: number;
  confirmation_notice_id: string | null;
  image_data_url: string;
  corners_norm: [CornerPoint, CornerPoint, CornerPoint, CornerPoint];
  palette_hex: string[];
  recommended_models: GarmentModelType[];
  story_id: string;
  story_en: string;
  used_fallback?: boolean;
  metadata_missing?: boolean;
  created_at_ms: number;
}

const TTL_MS = 30 * 60 * 1000; // 30 minutes
const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "sanggit-data")
  : path.join(process.cwd(), "data");
const DRAFT_FILE = path.join(DATA_DIR, "runtime-tg-drafts.json");

let memDrafts: TelegramFabricDraft[] = [];

function pruneExpired(list: TelegramFabricDraft[]): TelegramFabricDraft[] {
  const now = Date.now();
  return list.filter((d) => now - d.created_at_ms < TTL_MS);
}

function loadDrafts(): TelegramFabricDraft[] {
  try {
    if (fs.existsSync(DRAFT_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DRAFT_FILE, "utf-8"));
      if (Array.isArray(parsed)) {
        memDrafts = pruneExpired(parsed);
        return memDrafts;
      }
    }
  } catch {
    // Fallback safely to memory
  }
  memDrafts = pruneExpired(memDrafts);
  return memDrafts;
}

function persistDrafts(list: TelegramFabricDraft[]): void {
  memDrafts = pruneExpired(list);
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DRAFT_FILE, JSON.stringify(memDrafts, null, 2), "utf-8");
  } catch {
    // Ignore read-only serverless filesystem
  }
}

export function putDraft(draft: TelegramFabricDraft): TelegramFabricDraft {
  const list = loadDrafts().filter(
    (d) => d.draft_id !== draft.draft_id && d.chat_id !== draft.chat_id
  );
  persistDrafts([draft, ...list]);
  return draft;
}

export function getDraftById(draftId: string): TelegramFabricDraft | null {
  return loadDrafts().find((d) => d.draft_id === draftId) ?? null;
}

export function getEditingDraftForChat(chatId: number): TelegramFabricDraft | null {
  return loadDrafts().find((d) => d.chat_id === chatId && d.awaiting_edit) ?? null;
}

export function updateDraft(
  draftId: string,
  patch: Partial<TelegramFabricDraft>
): TelegramFabricDraft | null {
  const list = loadDrafts();
  const idx = list.findIndex((d) => d.draft_id === draftId);
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...patch };
  persistDrafts(list);
  return list[idx];
}

export function deleteDraft(draftId: string): void {
  const list = loadDrafts().filter((d) => d.draft_id !== draftId);
  persistDrafts(list);
}
