import { invoke } from "@tauri-apps/api/core";

/**
 * Typed client for the Tauri command boundary (SDD §2.5).
 * UI/features must call this module, never `invoke` directly and never
 * workspace/SQL/filesystem APIs.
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
