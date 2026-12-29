---
name: cv-architecture
description: Project structure, data model and build order for the local CV builder. Use before starting any feature or changing stored data.
---

# Architecture
Stack: TypeScript, React, Vite, TipTap, IndexedDB (via Dexie). Local only, no accounts. Tauri is an optional later wrapper.

## Data model
- Resume: id, schemaVersion, language, sourceResumeId?, layout, sections[]
- Section: id, type, title, column, spacing override?, entries[]
- Entry: id, fields (role, organisation, dates), body (TipTap JSON)

CV data is the single source of truth, because layout, diff and translation all depend on it. IDs never change on edit, move or translation. Layout settings stay separate from content.

## Build order
1. Model, editor, one template
2. Storage and PDF export
3. Layouts
4. Versioning and diff
5. Translation

Finish and test each step before the next. Check current library docs before using an API.
