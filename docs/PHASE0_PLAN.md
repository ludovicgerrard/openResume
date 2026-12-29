# Phase 0 Implementation Plan

Grounding: SDD §18 (plan before feature coding), §16 Phase 0, §10 repo
structure; decisions in `DECISIONS.md` (D-001…D-009, with D-006 = TypeScript
and D-007 = MUI closed 2026-12-29; D-003 mechanics gated by the spike below).
Status: **owner-approved and executed 2026-12-29** — see the Phase 0
milestone report in `ROADMAP.md` for results (frontend verify PASS,
Windows-target Rust check/Clippy PASS, D-003 spike PASS on print quality;
full verify + packaged build in Windows CI).

## 1. Environment findings (this machine, 2026-12-29)

| Item | Found | Implication |
|---|---|---|
| OS | WSL2 Linux (x86_64) | Dev host is not the Windows MVP target; packaged-build verification needs a Windows runner/machine (see Risks) |
| Node / npm | v26.13.0 / 11.20.0 | Frontend toolchain present |
| pnpm | not installed | Enable via Corepack and pin with `packageManager` in `package.json` |
| Rust | rustc/cargo 1.95.0 stable; `x86_64-pc-windows-gnu` target + `cargo-xwin` present | Rust checks and Windows cross-compile *checks* are possible locally |
| Tauri Linux prereqs | `pkg-config`/WebKitGTK absent | Linux desktop build not runnable until prereqs installed; do not block Phase 0 on it — Windows verification via CI (below) |

## 2. Phase 0 objectives and scope

Deliver a runnable blank desktop app (SDD §16 Phase 0): Tauri 2 + React +
Vite + TypeScript shell with navigation and error boundary; Rust command
boundary with typed errors and input/path validation; lint/format/test/build
wiring; CI; dependency/licence inventory; this plan's D-003 spike result
recorded in `DECISIONS.md`.

Explicitly **out of scope** for Phase 0: domain model, SQLite schema,
editor features, renderer, PDF export (the spike only proves the Chromium
print path on a sample document), translation, versioning. No empty
folders/modules for future features (SDD §10 caution).

## 3. Proposed architecture and module boundaries

Adapted from SDD §10/§2.5 to the closed decisions (TypeScript, MUI):

```text
src/                     React + TypeScript frontend
  app/                   bootstrap, providers (MUI theme), error boundary, shell/nav
  features/              projects, editor, layout-designer, preview, export,
                         translation, history, templates, settings (created per phase)
  domain/                pure TS CV domain types + Zod schemas; no React/Tauri imports
  infrastructure/        typed Tauri command client, renderer interface, asset/storage adapters
src-tauri/
  src/commands           validated Tauri commands, typed errors
  src/services           use-case coordination (SDD §9 starts Phase 1)
  src/persistence        SQLite repositories + migrations (Phase 1)
  src/export             renderer/Chromium adapter interface (Phase 4; spike in Phase 0)
tests/                   unit/integration/e2e (grown per phase, SDD §14)
```

Layering rules (SDD §2.5): UI never touches SQL/filesystem paths; domain
never depends on React/Tauri; renderer consumes validated content+layout
and never mutates them; no business logic only in UI handlers.

Known boundary to design carefully in Phase 0: the typed contract between
TypeScript and Rust commands (payload/error shapes), mirrored by Zod
schemas on the frontend and serde + explicit validation in Rust (§2.2).

## 4. Dependency choices (versions pinned at scaffold time)

| Area | Choice | Reason |
|---|---|---|
| Shell/backend | Tauri 2, Rust | D-001; native services behind interfaces |
| Frontend | React + Vite + TypeScript (D-006) | Schema-heavy domain; SDD allows TS when documented |
| UI | MUI (D-007) | Accessible components/dialogs/focus out of the box; theme tokens as CSS variables; app shell only |
| Rich text | TipTap/ProseMirror | Constrained schema (§4.4), JSON storage |
| State | Zustand (transient UI/editor only) | Persisted document state stays behind domain/service boundary (§2.2) |
| Validation | Zod (TS) + serde (Rust) | Runtime validation both sides of the boundary |
| Tests | Vitest, Rust tests; Playwright where supported + Tauri smoke tests | SDD §14 |
| Lint/format | ESLint + Prettier, Rustfmt + Clippy | SDD §2.2 |
| SQLite driver | *Decide in Phase 1 spike* (`rusqlite` bundled vs `sqlx`) | §6.1 requirements; not needed for Phase 0 shell |
| Chromium runtime | *Decide via D-003 spike* (bundled vs managed, pinned) | Criteria in `DECISIONS.md` D-003 |

Exact versions are resolved at scaffold time to mutually compatible,
currently supported releases, pinned in the lockfile, and summarised in
`DECISIONS.md` (SDD §0 rule 11). Check current library docs before using
any API. No dependency is adopted solely because it was named in the older
skill docs (Dexie, Tailwind/shadcn are superseded).

Single verification entry point: `pnpm verify` running frontend lint,
format check, `tsc --noEmit`, Vitest, production build, `cargo fmt --check`,
Clippy, and `cargo test` (SDD §17); individual commands stay available.

## 5. D-003 Chromium spike (Phase 0, gates Phase 4)

Prove on a throwaway sample document (not production code): headless
Chromium print-to-PDF yields selectable A4/Letter text, embedded/bundled
fonts, working links, correct multi-page output, deterministic bytes for
identical input, fully offline with a pinned runtime — never downloaded
silently at runtime. Compare bundled-Chromium vs managed-runtime options
on size, licence, update mechanism, and packaged-Windows behaviour;
record the choice (or a shortlist with a Phase 4 gate) in `DECISIONS.md`.

## 6. Risks and mitigations

1. **Windows-first product, Linux/WSL dev host.** Mitigation: Windows CI
   runner (e.g. `windows-latest`) builds and smoke-tests the packaged app
   from Phase 0; local WSL runs frontend/Rust checks and cross-compile
   checks only. Linux desktop build needs WebKitGTK prereqs (post-MVP).
2. **Chromium footprint/licensing (D-003).** Spike before Phase 4; renderer
   behind an interface so the runtime can be substituted (§2.3).
3. **TS↔Rust contract drift.** Single typed command/error contract,
   contract tests across the boundary, Zod/serde parity checks (§13).
4. **App/CV style leakage.** MUI app tokens `--app-` vs renderer-owned
   `--cv-` CSS scoped under the template root; verified by the
   `ui-styling` "Done when" check from Phase 3 onward.
5. **Print/pagination fidelity.** Chromium print pagination + CSS first;
   introduce a calculation layer only if fixtures (§14.4) prove it
   insufficient (§5.4).
6. **SQLite migration safety.** Migrations tested from Phase 1; backup
   before destructive migrations; original project preserved on failure.
7. **Tauri e2e limits.** Playwright covers the frontend; Tauri-specific
   smoke tests cover the shell (§14.3) — do not claim e2e coverage the
   harness cannot actually run.

## 7. Milestone map (detail in `ROADMAP.md`)

| Phase | Deliverable | Gate |
|---|---|---|
| 0 Foundation | Runnable blank packaged app, `pnpm verify`, CI | Exit checks §16; D-003 spike recorded |
| 1 Domain + persistence | Project CRUD in SQLite, autosave, assets | Restart/migration tests |
| 2 Structured editor | Editable CV, TipTap round-trip | IDs/content preserved |
| 3 Renderer + preview | Live preview, 2 templates | No content mutation; overflow warnings |
| 4 PDF export | Controlled-Chromium PDF | §14.4 fixture parity |
| 5 Portable + backup | `.cvproj` round trip | Invalid archives rejected safely |
| 6 Translation | Language variants, 1 provider | Manual edits protected; stale detection |
| 7 Versioning + diff | Snapshots, compare, restore | Immutable; restore reversible |
| 8 Polish/release | Windows installer, RC | Full §15 acceptance on clean Windows |

## 8. Phase 0 task list (execution detail in `ROADMAP.md`)

1. Enable Corepack/pnpm; record versions.
2. Scaffold Tauri 2 + React + Vite + TypeScript; pin dependencies.
3. App shell: MUI theme/provider (light/dark/system), navigation (§3.1),
   error boundary, empty states.
4. Rust command boundary: one ping/health command end-to-end (typed
   request/response/error) to prove the TS↔Rust contract.
5. Tooling: ESLint/Prettier/Vitest + Rustfmt/Clippy; `pnpm verify`.
6. CI: Windows runner building the packaged app + running `pnpm verify`
   (Linux job optional for frontend/Rust checks).
7. D-003 Chromium spike on a sample document; record outcome in `DECISIONS.md`.
8. Dependency/licence inventory; confirm no secrets/user data in repo.
9. Milestone report per `ROADMAP.md` template; update checkboxes.

**Phase 0 exit checks (SDD §16):** app starts in dev and packaged build;
frontend tests and Rust checks run; no secrets or user data in repo.
