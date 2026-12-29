---
name: storage-versioning-diff
description: Autosave, backups, named versions and visual comparison. Use for persistence, history, restore or diff work.
---

# Storage, versions, diff
- Autosave the draft after a short pause and show the save state.
- A version is an immutable full snapshot with name and date.
- Restoring first snapshots the current draft, so nothing is lost.
- Export and import JSON. Validate on import and migrate by schemaVersion without overwriting existing data.
- Diff: match sections and entries by ID, report added, removed, moved and changed, then diff words inside changed fields (for example with the diff or diff-match-patch library). Show formatting and layout changes separately.
- View: side by side and inline; never rely on colour alone.

Done when: tests cover each change type and a restore round trip.
