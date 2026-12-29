# Roadmap / TODO — CV Resume Builder

Execution checklist derived from `CV_Resume_Builder_SDD.md` §16 (phases),
§15 (acceptance criteria) and `DECISIONS.md` (open decisions).
The SDD is the source of truth for requirements; this file only tracks
status. Update it at each milestone report (SDD §0 rule 10, §17).

**Status (2026-12-29):** Pre-Phase 0 documentation complete (decisions
D-006 = TypeScript, D-007 = MUI closed; skill docs aligned; plan drafted in
`PHASE0_PLAN.md`, awaiting approval). Phase 0 coding not started. Stack in
`DECISIONS.md` D-001…D-009 (SDD desktop stack: Tauri 2 + Rust + SQLite +
controlled Chromium PDF). D-003 Chromium mechanics pending the Phase 0
spike, hard gate before Phase 4.

Legend: `- [ ]` pending · `- [x]` done · ⛔ blocked by decision

---

## Pre-Phase 0 — Documentation alignment

- [x] Close D-006: TypeScript for the whole frontend (2026-12-29)
- [x] Close D-007: MUI for app UI; `--app-`/`--cv-` token separation (2026-12-29)
- [ ] Spike D-003: controlled Chromium PDF mechanics (bundled vs managed, size/licence/offline pinning) — Phase 0 task, hard gate before Phase 4
- [x] Revise stale skill docs to match the SDD: `cv-architecture` (Dexie → SQLite), `ui-styling` (Tailwind/shadcn/iframe → MUI + token boundaries), `layout-preview-pdf` (browser print → controlled Chromium), `storage-versioning-diff` (JSON-only → SQLite + `.cvproj` archive); also aligned `rich-text-editing`, `cv-translation`, `AGENTS.md`
- [x] Write Phase 0 implementation plan: architecture/module boundaries, dependency choices with reasons, risks, milestone map (SDD §18) — `docs/PHASE0_PLAN.md`, awaiting owner approval

**Done when:** the three decisions are recorded in `DECISIONS.md`, no doc
still instructs the superseded browser-first stack, and the plan is approved.

## Phase 0 — Project foundation (SDD §16)

- [ ] Inspect environment/toolchain (Node, pnpm, Rust, Tauri prerequisites)
- [ ] Initialise Tauri 2 + React + Vite app
- [ ] Lint/format/test wiring: ESLint + Prettier, Vitest, Rustfmt + Clippy; single verify command (e.g. `pnpm verify`, §17)
- [ ] App shell: navigation (§3.1), error boundary, typed Rust command boundary
- [ ] CI workflow if repository is hosted; dependency/licence inventory
- [ ] Confirm no secrets or user data in the repository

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

## Milestone report template (per SDD §17)

At the end of each phase, append a dated entry:

- Completed requirements · Files/modules changed · Architecture decisions
  (link `DECISIONS.md`) · Tests run and results · Build/package status ·
  Known issues/deferred requirements · Next milestone plan
