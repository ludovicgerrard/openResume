# Dependency / Licence Inventory

Generated 2026-12-29 during Phase 0 scaffolding (SDD §16 Phase 0).
Authoritative versions are pinned in `pnpm-lock.yaml` and
`src-tauri/Cargo.lock`; regenerate the full JS list with
`pnpm licenses list` and Rust metadata with `cargo metadata`.
A dependency/security audit is repeated before release (Phase 8).

## Direct frontend dependencies (`package.json`)

Runtime: `@mui/material`, `@mui/icons-material`, `@emotion/react`,
`@emotion/styled`, `react`, `react-dom`, `@tauri-apps/api`,
`@tauri-apps/plugin-opener`.

Dev: `@tauri-apps/cli`, `vite`, `@vitejs/plugin-react`, `typescript`,
`eslint` + plugins/configs, `prettier`, `vitest`,
`@testing-library/react`, `jsdom`, `@types/*`, `globals`.

TipTap, Zustand, and Zod are decided stack components (D-001/D-006) but
are intentionally not installed until their phases (editor/state/domain),
per the SDD rule against building before they are needed (§10).

## JavaScript licence summary (271 packages incl. transitive)

| Licence | Packages |
|---|---|
| MIT | 220 |
| Apache-2.0 | 17 |
| ISC | 11 |
| BSD-2-Clause | 7 |
| BSD-3-Clause | 6 |
| BlueOak-1.0.0 | 3 |
| Apache-2.0 OR MIT | 3 |
| MPL-2.0 | 2 |
| MIT OR Apache-2.0 | 1 |
| CC-BY-4.0 | 1 |

Note: MPL-2.0/CC-BY-4.0 entries are transitive (mostly tooling); confirm
none ship in the packaged app unexpectedly at the Phase 8 audit.

## Direct Rust crates (`src-tauri/Cargo.toml` → `Cargo.lock`)

- `tauri` 2.13.1, `tauri-build` 2.x, `tauri-plugin-opener` 2.7.3
- `serde` 1.0.230, `serde_json` 1.x
- 419 packages locked in total (transitive, Rust 1.95-compatible)
