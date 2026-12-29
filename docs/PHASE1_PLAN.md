# Phase 1 Plan — File-First MVP (supersedes the SQLite draft)

Owner decision 2026-12-29 (`DECISIONS.md` D-011): simplest professional
approach, **not** the SDD's SQLite/projects-database design. One
`.cv.json` file per CV — the file format is the storage, the backup,
and the export. (OpenDM precedent: portable JSON next to the exe, no DB.)

## Architecture

- **Frontend owns the document:** one Zod schema (`src/domain/schema.ts`),
  one Zustand store (`src/features/editor/store.ts`), TipTap-JSON bodies
  (textarea editing in this slice, TipTap UI in Phase 2 — same storage).
- **Rust is a thin file servant:** `load_document` / `save_document`
  (atomic temp-write + `.bak` of previous + rename; only checks
  `schemaVersion == 1`). Native open/save dialogs via tauri-plugin-dialog.
- **Preview:** one pure renderer (`CvPreview`) from document + settings;
  later phases reuse it for print/PDF.

## File format v1 (`.cv.json`)

```json
{
  "schemaVersion": 1,
  "language": "en",
  "settings": { "pageSize": "A4", "accent": "#1565c0", "spacing": "normal" },
  "profile": { "fullName": "...", "title": "...", "email": "...", "summary": { "id": "uuid", "type": "richText", "content": { "type": "doc", "content": [] } } },
  "sections": [
    { "id": "uuid", "type": "experience", "title": "Professional Experience",
      "entries": [ { "id": "uuid", "heading": "Role", "subheading": "Org",
                     "location": "", "startDate": "2022-01", "endDate": "",
                     "body": { "id": "uuid", "type": "richText", "content": { "type": "doc", "content": [] } } } ] }
  ]
}
```

Unified entry shape for every section type (heading/subheading/location/
dates/body) keeps the editor to one form. Settings live in the document —
no separate Layout entity in the MVP.

## Slice 1 (this implementation)

- Open/Save/Save As/New via native dialogs; dirty tracking; autosave of a
  named file 1 s after edits; save errors surfaced, document never lost
  (previous file kept as `.bak`).
- Editor: document settings, profile form, sections/entries CRUD +
  reorder; live A4/Letter preview with accent/spacing settings.
- Tests: Zod schema + rich-text helpers (Vitest), Rust save/load/backup/
  version tests; verified via the direct debug-exe loop (`dev-wsl.sh`).

## Later slices (each locally verified, committed only on approval)

2. TipTap editor replacing textareas (bold/italic/lists/links, paste
   sanitization); photo embed (size-capped data URL in JSON).
3. Print/PDF from the preview renderer; verify selectable text.
4. Optional, only if needed: snapshot files in `.history/`, translation
   as a linked second file, diff as pure TS over two documents.
   A searchable multi-project library (SQLite) remains a one-way-after
   migration option — ordinary JSON files import trivially.

## Exit checks (slice 1)

Create/edit → Save As → quit → Open shows identical document; second save
leaves a valid `.bak`; corrupt/foreign-version files rejected with a
clear message and the editor document untouched; debug exe launches via
`scripts/dev-wsl.sh` with backend ping OK.
