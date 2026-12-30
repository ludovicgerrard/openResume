import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { SectionNav } from "../features/editor/SectionNav";

type View = "edit" | "preview";

/** Two stacked panes: the active one is in front, the other waits behind. */
export function Stage({ editor, preview }: { editor: ReactNode; preview: ReactNode }) {
  const [view, setView] = useState<View>("edit");
  const [moving, setMoving] = useState(false);
  const editing = view === "edit";

  // Scrollbars stay invisible while the panes slide (slightly over 0.45s).
  useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(() => setMoving(false), 500);
    return () => window.clearTimeout(timer);
  }, [moving, view]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        setView((current) => (current === "edit" ? "preview" : "edit"));
        setMoving(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const Icon = editing ? ChevronRight : ChevronLeft;
  const label = editing ? "Show preview" : "Back to editor";

  return (
    <main className="stage" data-moving={moving || undefined}>
      <SectionNav hidden={!editing} />
      <div className="pane" data-editor-pane data-pos={editing ? "front" : "left"} inert={!editing}>
        <div className="mx-auto max-w-5xl rounded-2xl border border-border bg-card px-8 py-8 sm:px-8 sm:py-8 shadow-2xl">
          {editor}
        </div>
      </div>
      <div className="pane" data-pos={editing ? "right" : "front"} inert={editing}>
        <div className="mx-auto w-fit">{preview}</div>
      </div>
      <button
        type="button"
        className="stage-arrow"
        data-side={editing ? "right" : "left"}
        aria-label={label}
        title={`${label} (Ctrl/⌘ + Enter)`}
        onClick={() => {
          setView(editing ? "preview" : "edit");
          setMoving(true);
        }}
      >
        <Icon className="size-10" />
      </button>
    </main>
  );
}
