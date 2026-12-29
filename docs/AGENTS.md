# CV builder: start here
A local-first CV/resume builder desktop app: Tauri 2 + Rust, React + TypeScript + Vite, TipTap, SQLite. Windows-first MVP.

## Always
Read `CV_Resume_Builder_SDD.md` (source of truth), `DECISIONS.md` (locked/open choices) and the current phase in `ROADMAP.md` first, then the skill for your task.

## Skills
- cv-architecture: stack, data model, build order
- rich-text-editing: editor, paste, spacing
- layout-preview-pdf: templates, preview, PDF
- storage-versioning-diff: SQLite, assets, archives, versions, diff
- cv-translation: language variants
- ui-styling: app UI (MUI), kept separate from CV template styles

## Working rules
- Follow the phase order in `ROADMAP.md`, one phase at a time; test each phase against its exit checks and report (SDD §17) before moving on.
- Ask before changing the stack or the data model; record every deviation in `DECISIONS.md`.
- Never send CV data to a network service without explicit user action and disclosure.
