import { FilePlus2, FolderOpen, Moon, Save, SaveAll as SaveAs, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../components/ui";
import { CvEditor } from "../features/editor/CvEditor";
import { useEditorStore } from "../features/editor/store";
import { CvPreview } from "../features/preview/CvPreview";
import { pingBackend } from "../infrastructure/tauri";
import { ErrorBoundary } from "./ErrorBoundary";

type ThemeMode = "light" | "dark";

function initialTheme(): ThemeMode {
  const stored = window.localStorage.getItem("cv-theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function ThemeModeButton() {
  const [mode, setMode] = useState<ThemeMode>(initialTheme);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    window.localStorage.setItem("cv-theme", mode);
  }, [mode]);
  const next: ThemeMode = mode === "dark" ? "light" : "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      onClick={() => setMode(next)}
    >
      {mode === "dark" ? <Sun /> : <Moon />}
    </Button>
  );
}

function fileName(path: string | null): string {
  if (!path) return "Untitled CV";
  return path.split(/[\\/]/).pop() ?? path;
}

function EditorShell() {
  const doc = useEditorStore((state) => state.doc);
  const filePath = useEditorStore((state) => state.filePath);
  const dirty = useEditorStore((state) => state.dirty);
  const saveState = useEditorStore((state) => state.saveState);
  const error = useEditorStore((state) => state.error);
  const lastSavedAt = useEditorStore((state) => state.lastSavedAt);
  const newDocument = useEditorStore((state) => state.newDocument);
  const loadDocument = useEditorStore((state) => state.loadDocument);
  const saveDocument = useEditorStore((state) => state.saveDocument);
  const [backendOk, setBackendOk] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    pingBackend()
      .then(() => {
        if (!cancelled) setBackendOk(true);
      })
      .catch(() => {
        if (!cancelled) setBackendOk(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Autosave a named file shortly after edits; untitled documents never
  // prompt on their own (Save/Save As stay explicit).
  useEffect(() => {
    if (!dirty || !filePath) return;
    const timer = window.setTimeout(() => {
      void saveDocument();
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [doc, dirty, filePath, saveDocument]);

  const handleNew = () => {
    if (dirty && !window.confirm("Discard unsaved changes and start a new CV?")) return;
    newDocument();
  };

  const entryCount = doc.sections.reduce((sum, section) => sum + section.entries.length, 0);
  const saveLabel =
    saveState === "saving"
      ? "Saving…"
      : saveState === "error"
        ? "Save failed"
        : dirty
          ? "Unsaved changes"
          : lastSavedAt
            ? `Saved ${lastSavedAt}`
            : "Not saved yet";

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <header className="flex items-center gap-2 border-b border-border bg-card px-3 py-2">
        <span className="mr-2 text-base font-semibold whitespace-nowrap">Resume Studio</span>
        <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
          {fileName(filePath)}
          {dirty ? " *" : ""}
        </span>
        <Button variant="ghost" onClick={handleNew}>
          <FilePlus2 /> New
        </Button>
        <Button variant="ghost" onClick={() => void loadDocument()}>
          <FolderOpen /> Open
        </Button>
        <Button variant="ghost" onClick={() => void saveDocument()}>
          <Save /> Save
        </Button>
        <Button variant="ghost" onClick={() => void saveDocument(true)}>
          <SaveAs /> Save As
        </Button>
        <ThemeModeButton />
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 border-b border-destructive/40 bg-destructive/10 px-4 py-2 text-sm"
        >
          <p className="flex-1">{error} Your current document in the editor is unchanged.</p>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss error"
            onClick={() =>
              useEditorStore.setState({ error: null, saveState: dirty ? "idle" : "error" })
            }
          >
            <X />
          </Button>
        </div>
      )}

      <main className="flex min-h-0 flex-1">
        <div className="w-[46%] min-w-[380px] overflow-y-auto border-r border-border p-4">
          <CvEditor />
        </div>
        <div className="flex-1 overflow-y-auto bg-neutral-600 p-6 dark:bg-neutral-900">
          <div className="flex justify-center">
            <CvPreview doc={doc} />
          </div>
        </div>
      </main>

      <footer className="flex items-center gap-3 border-t border-border bg-card px-3 py-1.5 text-xs">
        <span>{saveLabel}</span>
        <span className="min-w-0 flex-1 truncate text-muted-foreground">
          {filePath ?? "Untitled — use Save As to choose a .cv.json file"}
        </span>
        <span className="whitespace-nowrap text-muted-foreground">
          {doc.sections.length} sections · {entryCount} entries · {doc.language}
        </span>
        <span
          title="Rust backend (ping command)"
          className={backendOk ? "text-emerald-500" : "text-amber-500"}
        >
          ● Backend {backendOk === null ? "…" : backendOk ? "connected" : "unavailable"}
        </span>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <EditorShell />
    </ErrorBoundary>
  );
}
