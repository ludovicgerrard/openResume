# Decision Log

Decisions are recorded here per `CV_Resume_Builder_SDD.md` §0 (rule 5) and
§19: date, context, options, decision, consequences. Until the older skill
docs are revised, the SDD is the source of truth where they conflict.

## D-001 — Overall stack and platform (2026-12-29)

- **Status:** Accepted
- **Context:** Two competing specifications exist: the lean skills in
  `docs/*/SKILL.md` (browser-first) and `CV_Resume_Builder_SDD.md`
  (desktop-first). The owner chose the SDD direction.
- **Options considered:**
  1. Hybrid browser-first: React + TypeScript + Vite + TipTap +
     Dexie/IndexedDB + Tailwind/shadcn, browser-print PDF, Tauri optional
     later.
  2. SDD desktop: Tauri 2 + Rust, SQLite, controlled Chromium PDF,
     Windows-first packaged application.
- **Decision:** Option 2 — follow the SDD stack. Windows 10/11 x64 is the
  primary MVP target (SDD §2.1); avoid Windows-only assumptions where
  practical; Linux/macOS builds are post-MVP. Frontend is React + Vite,
  rich text is TipTap/ProseMirror, state is Zustand for transient UI/editor
  state with a clear domain/service boundary for persisted state (SDD §2.2).
- **Consequences:**
  - A Rust toolchain/`src-tauri` backend is required from Phase 0; Tauri
    commands validate inputs, enforce safe paths, and return typed errors.
  - MVP acceptance includes a packaged, installable Windows build (§15).
  - The browser-first choices in `cv-architecture` (Dexie/IndexedDB),
    `ui-styling` (Tailwind/shadcn/ui, `--app-` tokens, iframe), and
    `layout-preview-pdf` (browser print engine) are superseded and those
    docs must be revised to match the SDD before implementation relies on
    them.
  - Invariants both specs agree on are kept: stable IDs, content/layout
    separation, TipTap JSON (not HTML), one renderer for preview and PDF,
    immutable snapshots with non-destructive restore, hash-based stale
    translation detection, local-first privacy.

## D-002 — Persistence: SQLite plus portable archive (2026-12-29)

- **Status:** Accepted (SDD §19 recommendation adopted)
- **Context:** Active store options: browser IndexedDB, SQLite database,
  or folder-based project files.
- **Decision:** SQLite is the active store (projects, documents/variants,
  layouts, asset metadata, translation records, snapshots, settings,
  migration state; transactions, foreign keys, indexes per §6.1), plus a
  versioned portable `.cvproj` ZIP archive independent of the internal
  schema (§6.3). Assets live in an app-managed directory under generated
  IDs, never raw user filenames as identity (§6.2).
- **Consequences:** Rust persistence layer with migrations and migration
  tests; archive import must validate contents/schema and reject path
  traversal, malicious entries, and decompression bombs; backup before
  destructive migrations; never silently overwrite existing projects.

## D-003 — PDF rendering runtime (2026-12-29)

- **Status:** Accepted in principle; runtime mechanics open (SDD §19.1)
- **Context:** Preview and PDF must match. Options: trust the OS WebView
  print path, or run a controlled Chromium. The browser-print route was
  rejected because WebView output differs across platforms.
- **Decision:** Follow the SDD §2.3/§5.6: same document-to-HTML/CSS
  renderer for preview and PDF, export executed in a controlled Chromium
  environment, renderer isolated behind an interface. Bundled vs. managed
  local Chromium must be chosen explicitly in Phase 0 (or before Phase 4),
  version-controlled or securely managed, documented here, and never
  silently downloaded at runtime.
- **Consequences:** Larger application/packaging footprint and Chromium
  update responsibilities; deterministic, offline-capable export; PDF
  regression fixtures (§14.4) are the acceptance gate.

## D-004 — Translation providers (2026-12-29)

- **Status:** Accepted approach; provider selection deferred (SDD §19.3)
- **Decision:** Manual translation workflow is always available. Integrate
  exactly one provider only after the core editor is stable (Phase 6),
  behind the provider interface in §8.3 (batch translate, cancellation,
  error mapping, offline/online classification). Local/offline providers
  (local LLM, offline MT) are future candidates; LibreTranslate/Ollama as
  named in the older skills are not adopted by default.
- **Consequences:** No vendor coupling in core logic; any online provider
  requires explicit user action, shows provider/destination/scope, and
  stores keys in OS secure storage — never in SQLite plaintext or project
  archives (§12.1).

## D-005 — UI language and localization (2026-12-29)

- **Status:** Accepted (SDD §19.4)
- **Decision:** English UI first; all user-facing strings prepared for
  localization from the start (§0 rule 14). CV language variants use BCP 47
  codes where applicable (§8.1).

## D-006 — Frontend language: JavaScript vs TypeScript (2026-12-29)

- **Status:** Open — decide in Phase 0 before scaffolding frontend code
  (SDD §19.5)
- **Context:** SDD defaults to JavaScript initially, TypeScript acceptable
  if it materially improves safety/maintainability; mixing styles is not
  allowed. The domain is schema-heavy (validation via Zod on the frontend).
- **Decision pending:** record the choice here with reasons when made; do
  not convert the whole project to TypeScript without a documented decision.

## D-007 — UI component and styling system (2026-12-29)

- **Status:** Open — select one in Phase 0 (SDD §2.2)
- **Context:** SDD requires one consistent system — MUI or a custom
  component system — with CSS variables and CSS Modules or equivalent;
  competing design systems must not be mixed. The skills' Tailwind +
  shadcn/ui choice is not carried over unless Phase 0 explicitly selects
  it and updates this log.
- **Decision pending:** pick the system and token approach; the strict
  app-styles vs CV-template-styles separation from `ui-styling` remains a
  goal, implemented via renderer/CSS-token boundaries instead of the
  previously specified iframe.
- **Consequences:** Styling choices affect the preview/renderer boundary
  and must be settled before Phase 3.

## D-008 — Snapshot granularity (2026-12-29)

- **Status:** Accepted (SDD §19.6)
- **Decision:** Full immutable snapshots first (§7.1) with sequence number,
  parent link, and content hash. Autosave checkpoints are separate,
  bounded by count/age, and are not permanent history (§7.2). Optimize to
  deduplicated/incremental storage only if measured size warrants it.

## D-009 — Templates and ATS positioning (2026-12-29)

- **Status:** Accepted (SDD §19.7–19.8)
- **Decision:** Code-defined templates in MVP (clean single-column
  ATS-friendly, modern two-column, compact per §5.2); a validated,
  non-executable user template format may come later. No guaranteed ATS
  scoring claims; skill bars, if offered, are optional and discouraged in
  the ATS template. No free-form design canvas, DOCX round-trip, or AI
  writing features in MVP (§1.3).
