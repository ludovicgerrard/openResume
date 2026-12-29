import { invoke } from "@tauri-apps/api/core";
import { open, save } from "@tauri-apps/plugin-dialog";

/**
 * Typed client for the Tauri command boundary (SDD §2.5).
 * UI/features must call this module, never `invoke` directly.
 */
export interface PingResponse {
  status: string;
  app: string;
  version: string;
}

/** Health check proving the TypeScript ↔ Rust contract end to end. */
export function pingBackend(): Promise<PingResponse> {
  return invoke<PingResponse>("ping");
}

const CV_FILE_FILTERS = [{ name: "CV JSON", extensions: ["cv.json", "json"] }];

/** Native Open dialog; returns the chosen .cv.json path or null if cancelled. */
export async function pickOpenPath(): Promise<string | null> {
  const selected = await open({
    multiple: false,
    directory: false,
    filters: CV_FILE_FILTERS,
  });
  if (typeof selected === "string") return selected;
  if (Array.isArray(selected) && typeof selected[0] === "string") return selected[0];
  return null;
}

/** Native Save dialog; returns the chosen .cv.json path or null if cancelled. */
export async function pickSavePath(defaultPath = "cv.json"): Promise<string | null> {
  const selected = await save({ defaultPath, filters: CV_FILE_FILTERS });
  return typeof selected === "string" ? selected : null;
}

/** Load and JSON-parse a document file (Rust checks schemaVersion). */
export function loadDocumentFile(path: string): Promise<unknown> {
  return invoke<unknown>("load_document", { path });
}

/** Atomically save a document file (Rust writes temp file, backs up, renames). */
export function saveDocumentFile(path: string, content: unknown): Promise<void> {
  return invoke<void>("save_document", { path, content });
}
