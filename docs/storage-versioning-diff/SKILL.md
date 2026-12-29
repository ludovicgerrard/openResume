---
name: storage-versioning-diff
description: SQLite persistence, assets, portable archives, backups, snapshots and diff. Use for saving, history, restore or diff work.
---

# Storage, versions, diff
- SQLite is the active store (projects, documents, layouts, asset metadata, translations, snapshots, settings, migration state): transactions, foreign keys, indexed lookups. Assets live in an app-managed directory under generated IDs — never raw filenames as identity; validate type/size/dimensions and reject path traversal.
- Autosave the draft after a configurable idle delay (1-2 s example) and on safe lifecycle events; save atomically, show saving/saved/error state, recover after crashes, and never save invalid state that makes a project unreadable. Autosave checkpoints are bounded by count/age and are not permanent history.
- Portable project = versioned `.cvproj` ZIP archive (manifest, documents, layouts, assets, history snapshots), independent of the internal SQLite schema. Validate on import (contents, schemaVersion, missing assets); reject traversal, malicious entries, decompression bombs and unsupported versions; migrate without overwriting existing data. Treat imported files as untrusted.
- Backup/restore: user-triggered backups include DB + assets; restore validates and previews what will be replaced; back up before destructive migrations; provide integrity check. Never silently overwrite.
- A version (snapshot) is an immutable full snapshot: sequence number, label/note, timestamp, type (manual/milestone/autosave checkpoint), parent id, content hash, schemaVersion. Manual snapshots retained indefinitely unless the user deletes them.
- Restoring never erases later history: confirm, restore as the new current state, and record a restoration snapshot so the restore is itself undoable.
- Diff: match sections/entries/blocks by stable ID; report added, removed, moved/reordered and changed, then word/character-level diff inside changed rich text (Myers or equivalent). Offer content, layout, translation and whole-project scopes separately; ignore irrelevant generated metadata. View side by side and inline with labels/icons — never rely on colour alone.

Done when: tests cover each diff change type, migrations, archive round trip and a restore round trip, and a failed import/migration leaves the original project intact.
