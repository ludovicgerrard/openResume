# CV Studio (working title) — Local CV & Resume Builder

A private, local-first desktop application to create, edit, design,
translate, preview, export, and manage professional CVs/resumes.
No accounts, no telemetry, no cloud sync; works offline except when the
user deliberately invokes an online translation provider.

**Status:** Phase 0 foundation (see `docs/ROADMAP.md`). The app shell,
typed Rust command boundary, tooling, and CI are in place; CV features
arrive per phase.

## Stack

Tauri 2 + Rust · React + Vite + TypeScript · MUI (app UI) · TipTap ·
SQLite · controlled Chromium PDF — see `docs/DECISIONS.md` for the
recorded choices and `docs/CV_Resume_Builder_SDD.md` for the full
specification (source of truth).

## Develop

Prerequisites: Node (via Corepack pnpm), Rust stable, and the
[Tauri prerequisites](https://tauri.app/start/prerequisites/) for your OS.
Windows 10/11 is the primary MVP target; the packaged build is verified
in CI on `windows-latest`.

```bash
corepack enable            # provides the pinned pnpm
pnpm install
pnpm verify                # lint, format check, typecheck, tests, build,
                           # cargo fmt/clippy/test
```

Local test/debug uses the direct Rust debug exe (OpenDM pattern — no
browser/Vite dev server, frontend embedded at compile time): from WSL,
`scripts/dev-wsl.sh`; on native Windows,
`powershell -ExecutionPolicy Bypass -File scripts\dev-windows.ps1`.
Debug builds are console-subsystem exes with F12 DevTools; release
builds have no debug surface.

## Docs

- `docs/CV_Resume_Builder_SDD.md` — implementation specification
- `docs/ROADMAP.md` — phase checklist and milestone reports
- `docs/DECISIONS.md` — architecture decision log
- `docs/PHASE0_PLAN.md` — Phase 0 plan and environment findings
- `docs/AGENTS.md` + `docs/*/SKILL.md` — agent working instructions
