---
name: cv-architecture
description: Project structure, data model and build order for the local CV builder. Use before starting any feature or changing stored data.
---

# Architecture
Stack (DECISIONS.md D-001/D-002/D-006/D-007): Tauri 2 + Rust desktop app (Windows 10/11 primary), React + Vite + TypeScript frontend, TipTap, MUI app UI, Zustand for transient UI/editor state, SQLite persistence, Zod (frontend) and serde (Rust) validation. Local only, no accounts, no telemetry, works offline except explicitly invoked online translation. The SDD (`docs/CV_Resume_Builder_SDD.md`) is the source of truth; record deviations in `docs/DECISIONS.md`.

## Data model
- Project: id, name, schemaVersion, defaultLanguage, activeDocumentId, archive status, asset references
- Document/Variant: id, projectId, name, languageCode (BCP 47), sourceDocumentId?, layoutId, content, optional job-target metadata
- PersonProfile: fullName, title, contact fields, links, photo asset reference (all optional/hideable)
- Section: id, type, title, visible, order, layout hints, entries[]. Types: profile/header, summary, experience, education, skills, projects, certifications, languages, interests, references, custom
- Entry: id, sectionId, type, order, structured fields, rich-text description blocks, optional date range (ISO 8601, month precision, "Present" allowed), optional links
- RichTextBlock: id, TipTap JSON (never HTML), plain-text projection, content hash
- Layout: id, templateId, page config, typography, section placements/columns, spacing, page-break rules, photo config, own schemaVersion
- Snapshot: immutable full state with sequence, label/note, timestamp, parent id, hash, schemaVersion

CV data is the single source of truth, because layout, diff and translation all depend on it. IDs never change on edit, move or translation. Layout references content IDs and stays separate from content; changing template never rewrites content.

## Build order
Phases 0-8 in `docs/ROADMAP.md` (foundation → domain/persistence → editor → renderer/preview → PDF → portable/backup → translation → versioning → polish). Keep the app runnable after every phase; test against each phase's exit checks and report before moving on. Check current library docs before using an API.
