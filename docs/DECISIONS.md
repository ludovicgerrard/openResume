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

- **Status:** Accepted in principle; runtime mechanics decided by a
  Phase 0 spike, hard decision gate before Phase 4 starts (SDD §19.1).
  Spike criteria: headless Chromium print-to-PDF producing selectable
  A4/Letter text with embedded/bundled fonts, working links and
  multi-page output, deterministic for identical input, fully offline
  with a pinned, securely managed runtime (never silently downloaded),
  acceptable bundle size/licensing, and a tested packaged-Windows path.
- **Spike result (2026-12-29, throwaway script outside the repo):**
  PASS on print quality. Headless Chromium (Playwright build r1260,
  Linux) rendered a 14-entry sample CV with `@page` A4 CSS to a 2-page,
  exact-A4 PDF (~40 KB) with selectable text extracting in correct
  order, Unicode intact (accents, Łódź, 日本語), and `/URI` link
  annotations present. Two runs produced byte-identical output
  (deterministic for identical input/fonts). NOT yet proven: Windows
  packaging size/licence mechanics for bundled vs managed Chromium
  (~290–430 MB unpacked on disk for tested builds) — interim direction
  is a pinned, managed runtime obtained at build/install time and
  shipped with the app, never silently downloaded at runtime; final
  mechanics remain gated before Phase 4 (§5.6 workflow unchanged).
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

## D-006 — Frontend language: TypeScript (2026-12-29)

- **Status:** Accepted (SDD §19.5 exercised: TypeScript chosen and
  documented here, as the SDD requires)
- **Context:** SDD defaults to JavaScript initially, TypeScript acceptable
  if it materially improves safety/maintainability; mixing styles is not
  allowed. The domain is schema-heavy (validation via Zod on the frontend),
  TipTap's API is type-rich, and the Tauri command boundary benefits from
  typed payloads/errors shared with the Rust serde layer.
- **Decision:** TypeScript for the whole frontend from scaffolding.
- **Consequences:** strict null/type checking in CI (`pnpm verify`);
  Zod schemas double as runtime validation and inferred types; plain
  JavaScript files are not introduced.

## D-007 — UI component and styling system: MUI (2026-12-29)

- **Status:** Accepted (SDD §2.2: one system — MUI selected)
- **Context:** SDD requires one consistent system — MUI or a custom
  component system — with CSS variables and CSS Modules or equivalent;
  competing design systems must not be mixed. The skills' Tailwind +
  shadcn/ui choice is not carried over.
- **Decision:** MUI for all app-shell UI (editor, dialogs, menus, forms).
  App theming uses MUI theme tokens exposed as CSS variables following
  the SDD's CSS-variables approach; light/dark/system themes apply to the
  app shell only. CV template styles are plain, renderer-owned CSS with
  `--cv-` tokens, never MUI components or app-theme values, so preview
  and PDF are identical in every app theme. Tailwind/shadcn are not used.
- **Consequences:** accessible controls, focus handling, and dialogs come
  from MUI rather than hand-rolled code; the preview/renderer boundary
  must enforce the app/CV style separation in code (scoped template root,
  no global leakage), verified by the `ui-styling` "Done when" check.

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

## D-010 — Local debug loop: direct Rust debug exe (2026-12-29)

- **Status:** Accepted (owner decision, supersedes the Phase 0
  `pnpm tauri dev`/browser-preview approach in `PHASE0_PLAN.md`)
- **Context:** Owner's OpenDM project (previous OpenCode session
  `ses_d8b023bf`, 2026-12-14…16) proved a faster loop: build frontend to
  `dist/` (embedded at compile time, no `devUrl`), kill the old instance,
  incremental `cargo build` (debug, no `--release`), launch
  `target/<triple>/debug/<app>.exe` directly. Browser/Vite-dev-server
  testing wastes time and does not exercise the embedded frontend or the
  Rust backend.
- **Decision:** Same loop here via `scripts/dev-wsl.sh` (WSL →
  `x86_64-pc-windows-gnu`, MinGW linker in `.cargo/config.toml`) and
  `scripts/dev-windows.ps1` (native Windows). No `devUrl`/dev server;
  `devtools` feature removed (debug builds get DevTools/F12
  automatically; release has no debug surface); template
  staticlib/cdylib crate types removed (desktop-only, and they break
  MinGW linking). Debug exe is console-subsystem
  (`cfg_attr(not(debug_assertions), windows_subsystem = "windows")` in
  `main.rs`, unchanged from the template).
- **Consequences:** every frontend change needs a rebuild via the script
  (seconds, incremental) — there is no hot reload and no browser preview;
  `pnpm tauri dev` is no longer a supported path. Verified 2026-12-29:
  debug exe built (193 MB, console subsystem), launched via WSL interop,
  `Get-Process` showed `cv-studio` Responding with window title
  "CV Studio".

## D-011 — File-first storage: one .cv.json per CV, no database (2026-12-29)

- **Status:** Accepted (owner decision; supersedes D-002 SQLite and the
  first `PHASE1_PLAN.md` draft for the MVP)
- **Context:** The SDD Phase 1 (SQLite, repositories, project library,
  asset store, TS↔Rust schema duplication) is heavy for the first
  working editor. Owner chose the simplest professional approach,
  following OpenDM's proven no-database design (portable JSON files).
- **Decision:** The document is a single `schemaVersion: 1` JSON file
  (profile, settings, sections/entries with unified entry shape,
  TipTap-JSON bodies). Frontend (Zod + Zustand) owns validation/state;
  Rust provides only native open/save dialogs plus atomic
  `load_document`/`save_document` (temp write + `.bak` backup + rename,
  `schemaVersion` check). Settings live inside the document (no Layout
  entity); photos, when added, embed as size-capped data URLs.
- **Consequences:** no migrations/driver/repository code; the file is
  simultaneously storage, backup, sharing and export format; corrupt or
  future-version files are rejected by Zod with the editor document
  untouched. Snapshots/translation/diff, if needed, layer on as files /
  pure TS functions later; a SQLite library can still be introduced
  afterwards by importing these JSON files. SDD §6.1/§6.3 and D-002 are
  deferred, not forgotten.

## D-012 — UI stack: Tailwind v4 + shadcn-style components (2026-12-29)

- **Status:** Accepted (owner decision; supersedes the MUI half of D-007)
- **Context:** Owner judged MUI dated/heavy. OpenDM's proven UI stack is
  Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first oklch theme tokens,
  `.dark` class) with hand-vendored shadcn-style components in
  `components/ui` (Radix primitives where needed, cva/clsx/tailwind-merge),
  `lucide-react` icons, and Zustand state.
- **Decision:** Same stack here: Tailwind v4 via the Vite plugin,
  shadcn-style primitives owned in `src/components/ui.tsx`
  (Button/Input/Textarea/Select/Field/Card), `lucide-react` icons,
  app tokens as CSS variables mapped through `@theme inline`, dark mode
  via the `.dark` class. MUI and Emotion are removed entirely.
- **Consequences:** bundle drops the MUI/Emotion runtime; CV preview
  uses plain elements with fixed print colours + `--cv-accent` (never
  app tokens), preserving the D-007 separation guarantee. Radix
  primitives are added only when a component needs them (no select/
  dialog framework yet — native select, `window.confirm` for now).

## D-013 — Product name: Resume Studio (2026-12-29)

- **Status:** Accepted (owner decision)
- **Decision:** The app is renamed from the working title "CV Studio" to
  **Resume Studio** everywhere user-visible and in build artefacts:
  Tauri `productName`/window title, bundle identifier
  (`app.resumestudio.desktop`), Cargo package/bin (`resume-studio.exe`),
  npm package, CI artefact name, and dev-script names/paths
  (`C:\Users\<user>\resume-dev`, Defender exclusion updated in
  `scripts/defender-exclusion.ps1` — re-run it elevated once for the new
  folder). Historical entries above keep the old name as history. The
  `.cv.json` file extension is unchanged (format name, not branding);
  the GitHub repository name is unchanged.
