# Roadmap / TODO — CV Resume Builder

Execution checklist derived from `CV_Resume_Builder_SDD.md` §16 (phases),
§15 (acceptance criteria) and `DECISIONS.md` (open decisions).
The SDD is the source of truth for requirements; this file only tracks
status. Update it at each milestone report (SDD §0 rule 10, §17).

**Status (2026-12-29):** Phase 0 executed (owner-approved plan in
`PHASE0_PLAN.md`): Tauri 2 + React + TypeScript + MUI shell scaffolded,
typed Rust `ping` boundary, `pnpm verify`, Windows CI configured, D-003
spike passed on print quality (mechanics gated before Phase 4). Packaged
Windows build is proven by CI (see milestone report below). Next: Phase 1.

Legend: `- [ ]` pending · `- [x]` done · ⛔ blocked by decision

---

## Pre-Phase 0 — Documentation alignment

- [x] Close D-006: TypeScript for the whole frontend (2026-12-29)
- [x] Close D-007: MUI for app UI; `--app-`/`--cv-` token separation (2026-12-29)
- [x] Spike D-003: controlled Chromium PDF mechanics — print-quality criteria passed 2026-12-29 (see `DECISIONS.md` D-003); bundled-vs-managed Windows packaging mechanics remain a hard gate before Phase 4
- [x] Revise stale skill docs to match the SDD: `cv-architecture` (Dexie → SQLite), `ui-styling` (Tailwind/shadcn/iframe → MUI + token boundaries), `layout-preview-pdf` (browser print → controlled Chromium), `storage-versioning-diff` (JSON-only → SQLite + `.cvproj` archive); also aligned `rich-text-editing`, `cv-translation`, `AGENTS.md`
- [x] Write Phase 0 implementation plan: architecture/module boundaries, dependency choices with reasons, risks, milestone map (SDD §18) — `docs/PHASE0_PLAN.md`, awaiting owner approval

**Done when:** the three decisions are recorded in `DECISIONS.md`, no doc
still instructs the superseded browser-first stack, and the plan is approved.

## Phase 0 — Project foundation (SDD §16)

- [x] Inspect environment/toolchain (Node 26.13, pnpm 12.31 via Corepack, Rust 1.95 + `x86_64-pc-windows-gnu`; Linux WebKitGTK prereqs absent — packaged Windows build verified in CI, see `PHASE0_PLAN.md` §1)
- [x] Initialise Tauri 2 + React + Vite + TypeScript app (MUI, D-006/D-007)
- [x] Lint/format/test wiring: ESLint + Prettier, Vitest, Rustfmt + Clippy; single `pnpm verify` command (§17)
- [x] App shell: MUI theme (light/dark/system), navigation (§3.1), error boundary, typed Rust `ping` command boundary with frontend client + smoke test
- [x] CI workflow (`.github/workflows/ci.yml`, `windows-latest`: verify + `tauri build` + installer artifacts); dependency/licence inventory (`docs/DEPENDENCY_INVENTORY.md`, lockfiles pinned)
- [x] Confirm no secrets or user data in the repository (`.env*` gitignored; spike artefacts kept outside the repo)

**Deliverable:** runnable blank desktop app with test/build commands.
**Exit checks:** app starts in dev and packaged build; frontend tests and
Rust checks run; no secrets/user data in repo.

## Phase 1 — Domain model and persistence

- [ ] Schema-versioned project/document/layout models (§4.2) with formal schemas + validation (Zod / serde)
- [ ] Rich-text (TipTap JSON) serialization and normalization rules (§4.4)
- [ ] SQLite schema, migrations, repositories; transactions + foreign keys (§6.1)
- [ ] Project CRUD use cases (§9: Create/Open/Save/Rename/Duplicate/Delete)
- [ ] Asset service: app-managed directory, generated IDs, type/size/path validation (§6.2)
- [ ] Autosave (1–2 s idle, atomic, visible status, crash recovery) (§6.4)
- [ ] Sample fixture project + repository/migration tests

**Deliverable:** create/save/open/rename/duplicate/delete a project with
structured content, surviving restart.
**Exit checks:** data survives restart; migration/repository tests pass;
save failure is visible and recoverable.

## Phase 2 — Structured editor

- [ ] Editor screen per §3.3 (command bar, section tree, editing surface, properties/preview panes)
- [ ] Profile form (§4.2 Person Profile; optional/hideable fields)
- [ ] Section & entry CRUD + reordering, IDs preserved (§9 use cases)
- [ ] TipTap rich-text integration (constrained schema §4.4), undo/redo
- [ ] Keyboard navigation + shortcuts (§11.2), autosave integration
- [ ] Content validation warnings (§13.1), empty/error/loading states

**Deliverable:** complete editable CV without rendering/PDF.
**Exit checks:** structured data persists; rich text round-trips;
reordering preserves IDs/content.

## Phase 3 — Template renderer and preview

- [ ] Renderer input model + template registry (code-defined templates, §5.2: ATS single-column first, then two-column, compact)
- [ ] CSS token system for templates, strictly separate from app styles (§5.1, D-007)
- [ ] Page size A4/Letter, margins, layout controls (§3.4)
- [ ] Preview pane: page boundaries/count, zoom/fit-to-width, debounced updates (§5.5)
- [ ] Overflow/pagination rules and warnings (§5.4)
- [ ] Renderer tests + fixtures

**Deliverable:** CV renders consistently in live preview.
**Exit checks:** content/layout changes update preview; templates never
mutate document content; known overflow cases warn in preview.

## Phase 4 — PDF export

- [ ] Controlled Chromium pipeline per D-003 decision (no silent runtime downloads)
- [ ] Export dialog/workflow §5.6: validate → warn → freeze snapshot → render → generate → validate output; overwrite confirmation
- [ ] Font embedding/substitution predictability, working links, multi-page A4/Letter
- [ ] PDF regression fixtures (§14.4): 1/2-page, long lists, Unicode, URLs, missing/large photo, narrow columns, font substitution, page-break edge cases

**Deliverable:** reliable PDF export matching preview within documented limits.
**Exit checks:** PDF text selectable/searchable; page dimensions correct;
no major clipping on fixtures; preview/export parity tested.

## Phase 5 — Portable projects and backup

- [ ] `.cvproj` archive format: manifest, documents, layouts, assets, history (§6.3)
- [ ] Export/import with schema validation; safe extraction (traversal/zip-bomb/malicious-entry rejection)
- [ ] Backup/restore UI with replace-preview; integrity check/diagnostics (§6.5)
- [ ] Round-trip + invalid-archive tests

**Deliverable:** transfer/backup projects safely.
**Exit checks:** round-trip preserves content, layout, languages, assets;
invalid archives rejected safely; nothing overwritten silently.

## Phase 6 — Translation

- [ ] Language-variant data model, BCP 47, status model: missing/current/stale/manually-edited/pending/failed/reviewed (§8.1)
- [ ] Manual translation UI (§3.5): whole-CV or selected blocks, accept/reject, protected terms
- [ ] Provider abstraction (§8.3 interface) + configuration; integrate one provider (D-004), keys in OS secure storage
- [ ] Rich-text segment translation preserving marks/structure; source-hash stale detection (§8.2, §8.4)
- [ ] Failure/cancellation handling without data loss; translation tests

**Deliverable:** maintain and export multiple language variants.
**Exit checks:** formatting/IDs preserved; source change marks target
stale; manual edits protected; network use explicit and disclosed.

## Phase 7 — Versioning and diff

- [ ] Snapshot model/persistence: immutable, sequence + parent + hash, retention policy (§7.1–7.2, D-008)
- [ ] Named snapshots + timeline/history UI (§3.6)
- [ ] Structural diff (added/removed/reordered/modified) and word-level rich-text diff (§7.3–7.5), labels/icons beyond colour
- [ ] Compare UI: side-by-side and inline; content vs layout vs translation diff scopes
- [ ] Restore workflow: preserve newer history, create restoration snapshot (§7.6)
- [ ] Diff/snapshot/restore tests

**Deliverable:** inspect and restore historical CV revisions.
**Exit checks:** snapshots immutable; diff identifies changes correctly;
restore reversible, newer history never erased.

## Phase 8 — Polish and release

- [ ] Keyboard-shortcut pass (§11.2 collisions checked)
- [ ] Accessibility pass: WCAG AA contrast, visible focus, screen-reader status (§11.3)
- [ ] UI string localization (§0 rule 14), error-UX pass (§11.4)
- [ ] Performance profiling + large-document tests
- [ ] Windows installer, app icon/metadata, update policy (no silent install)
- [ ] Dependency/security audit; user guide; release checklist

**Deliverable:** release-candidate Windows application.
**Exit checks:** full §15 acceptance suite passes; packaged app verified
on a clean Windows environment; backup/recovery instructions documented.

---

## Milestone report — Phase 0 (2026-12-29)

- **Completed requirements:** SDD §16 Phase 0; Pre-Phase 0 decisions
  D-006 (TypeScript) and D-007 (MUI) closed; D-003 spike run.
- **Files/modules:** scaffold (`src/app` shell/theme/error boundary,
  `src/infrastructure/tauri.ts` typed client, `src-tauri` with `ping`
  command + unit test), tooling configs, `.github/workflows/ci.yml`,
  `README.md`, `docs/PHASE0_PLAN.md`, `docs/DEPENDENCY_INVENTORY.md`.
- **Architecture decisions:** `DECISIONS.md` D-001…D-009; spike result
  recorded in D-003.
- **Tests run:** `pnpm verify:frontend` PASS (ESLint, Prettier check,
  `tsc --noEmit`, Vitest 1/1, production build); `cargo fmt --check`
  PASS; `cargo check` + Clippy for `x86_64-pc-windows-gnu` PASS;
  Chromium spike PASS (deterministic 2-page A4, selectable Unicode
  text in order, `/URI` links). Full `pnpm verify` (incl. `cargo test`)
  PASS in Windows CI (run 52496128372, `ab86faf`).
- **Build/package status:** frontend production build PASS locally;
  packaged Windows build PASS in CI (`pnpm tauri build` on
  `windows-latest`, 16m59s incl. first-run cache): MSI + NSIS
  installers uploaded as the `cv-studio-windows` artifact (3.5 MB).
  Phase 0 exit checks met.
- **Known issues / limitations:** no local Linux desktop build (WebKitGTK
  prereqs absent on this WSL host; not required per plan); `cargo test`
  not run locally (Windows CI covers it); Chromium Windows packaging
  mechanics (size/licence) still gated before Phase 4; local cargo
  registry cache corruption (`time` crate extraction, `cargo-xwin`
  binary) was worked around during verification and does not affect CI.
- **Next milestone:** Phase 1 — domain model, SQLite persistence,
  assets, autosave (SQLite driver spike: `rusqlite` vs `sqlx`).

## Milestone report template (per SDD §17)

At the end of each phase, append a dated entry:

- Completed requirements · Files/modules changed · Architecture decisions
  (link `DECISIONS.md`) · Tests run and results · Build/package status ·
  Known issues/deferred requirements · Next milestone plan
