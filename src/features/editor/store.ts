import { create } from "zustand";
import { createEmptyDocument } from "../../domain/factory";
import { cvDocumentSchema, type CvDocument } from "../../domain/schema";
import {
  loadDocumentFile,
  pickOpenPath,
  pickSavePath,
  saveDocumentFile,
} from "../../infrastructure/tauri";

export type SaveState = "idle" | "saving" | "saved" | "error";

interface EditorState {
  doc: CvDocument;
  filePath: string | null;
  dirty: boolean;
  saveState: SaveState;
  error: string | null;
  lastSavedAt: string | null;
  /** Mutate a cloned draft; marks the document dirty. */
  update: (mutate: (doc: CvDocument) => void) => void;
  newDocument: () => void;
  loadDocument: () => Promise<void>;
  /** Returns true when the document was actually written. */
  saveDocument: (forceDialog?: boolean) => Promise<boolean>;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const useEditorStore = create<EditorState>((set, get) => ({
  doc: createEmptyDocument(),
  filePath: null,
  dirty: false,
  saveState: "idle",
  error: null,
  lastSavedAt: null,

  update: (mutate) => {
    const doc = structuredClone(get().doc);
    mutate(doc);
    set({ doc, dirty: true, saveState: "idle", error: null });
  },

  newDocument: () => {
    set({
      doc: createEmptyDocument(),
      filePath: null,
      dirty: false,
      saveState: "idle",
      error: null,
      lastSavedAt: null,
    });
  },

  loadDocument: async () => {
    try {
      const path = await pickOpenPath();
      if (!path) return;
      const raw = await loadDocumentFile(path);
      const parsed = cvDocumentSchema.safeParse(raw);
      if (!parsed.success) {
        set({
          saveState: "error",
          error: `This file is not a valid CV document (schemaVersion 1): ${parsed.error.issues[0]?.message ?? "invalid format"}`,
        });
        return;
      }
      set({
        doc: parsed.data,
        filePath: path,
        dirty: false,
        saveState: "idle",
        error: null,
        lastSavedAt: null,
      });
    } catch (error) {
      set({ saveState: "error", error: errorMessage(error) });
    }
  },

  saveDocument: async (forceDialog = false) => {
    const { doc, filePath } = get();
    try {
      const path = forceDialog || !filePath ? await pickSavePath("cv.json") : filePath;
      if (!path) return false;
      set({ saveState: "saving", error: null });
      await saveDocumentFile(path, doc);
      set({
        filePath: path,
        dirty: false,
        saveState: "saved",
        lastSavedAt: new Date().toLocaleTimeString(),
      });
      return true;
    } catch (error) {
      set({ saveState: "error", error: errorMessage(error) });
      return false;
    }
  },
}));
