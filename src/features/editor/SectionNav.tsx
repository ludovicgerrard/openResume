import { Palette, PanelLeftClose, PanelLeftOpen, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { SECTION_ICONS } from "./sectionIcons";
import { useEditorStore } from "./store";

/** Section menu fixed to the left edge; scrolls the editor pane, never the whole stage. */
export function SectionNav({ hidden }: { hidden: boolean }) {
  const sections = useEditorStore((state) => state.doc.sections);
  const items = [
    { id: "nav-profile", label: "Profile", icon: UserRound },
    ...sections.map((s) => ({
      id: `nav-${s.id}`,
      label: s.title || "Untitled",
      icon: SECTION_ICONS[s.type],
    })),
    { id: "nav-design", label: "Design", icon: Palette },
  ];
  const editorPane = () => document.querySelector("[data-editor-pane]");
  const [active, setActive] = useState(items[0]?.id);
  const [collapsed, setCollapsed] = useState(
    () => window.localStorage.getItem("cv-nav-collapsed") === "1",
  );
  const toggle = () => {
    window.localStorage.setItem("cv-nav-collapsed", collapsed ? "0" : "1");
    setCollapsed(!collapsed);
  };
  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose;
  const ids = items.map((item) => item.id).join();

  const offset = (pane: Element, id: string) =>
    (document.getElementById(id)?.getBoundingClientRect().top ?? 0) -
    pane.getBoundingClientRect().top;

  useEffect(() => {
    const pane = editorPane();
    if (!pane) return;
    const onScroll = () => {
      const passed = ids.split(",").filter((id) => offset(pane, id) <= 80);
      const atEnd = pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2;
      const list = ids.split(",");
      setActive(atEnd && pane.scrollTop > 0 ? list[list.length - 1] : (passed.pop() ?? list[0]));
    };
    pane.addEventListener("scroll", onScroll, { passive: true });
    return () => pane.removeEventListener("scroll", onScroll);
  }, [ids]);

  const go = (id: string) => {
    const pane = editorPane();
    pane?.scrollTo({ top: pane.scrollTop + offset(pane, id) - 24, behavior: "smooth" });
  };

  return (
    <nav
      inert={hidden}
      data-collapsed={collapsed}
      aria-label="Sections"
      className={`absolute inset-y-0 left-0 z-10 space-y-1 overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-r border-border bg-card p-2 transition-[width,translate] duration-300 ${collapsed ? "w-14" : "w-48"} ${hidden ? "-translate-x-full" : ""}`}
    >
      <button
        type="button"
        aria-label={collapsed ? "Expand menu" : "Collapse menu"}
        aria-expanded={!collapsed}
        onClick={toggle}
        className="flex h-9 w-full items-center justify-start px-3 text-muted-foreground hover:text-foreground"
      >
        <Toggle className="size-4" />
      </button>
      {items.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          title={label}
          aria-label={label}
          aria-current={active === id ? "true" : undefined}
          onClick={() => go(id)}
          className="flex h-9 w-full items-center gap-2 rounded-md px-3 text-left text-sm text-muted-foreground hover:bg-foreground/5 hover:text-foreground aria-[current]:bg-primary/10 aria-[current]:font-medium aria-[current]:text-foreground"
        >
          <Icon className="size-4 shrink-0" />
          {!collapsed && <span className="truncate">{label}</span>}
        </button>
      ))}
    </nav>
  );
}
