# Local CV & Resume Builder

## Implementation-Ready Software Design Specification (SDD)

**Status:** Product and engineering specification --- no implementation
code\
**Target:** Local-first desktop application, initially Windows\
**Primary audience:** Local coding agent / autonomous implementation
agent\
**Product name:** Working title `CV Studio` (must be configurable; do
not hard-code branding)

------------------------------------------------------------------------

# 0. Agent Execution Contract

This document is the source of truth for implementation. The agent
should:

1.  Read the entire specification before creating architecture or code.
2.  Build incrementally in the phases and vertical slices defined below.
3.  Keep the application runnable at the end of every milestone.
4.  Prefer simple, explicit, testable designs over premature
    abstractions.
5.  Do not silently remove, weaken, or reinterpret requirements. Record
    any conflict or proposed deviation in `docs/DECISIONS.md`.
6.  Do not implement cloud accounts, synchronization, telemetry, ads, or
    online storage. The application is local-first and must work without
    internet except when a user deliberately invokes an online
    translation provider.
7.  Never send CV data, personal details, files, or telemetry to a
    network service without explicit user action and clear disclosure.
8.  Do not put secrets, API keys, or user documents in source control.
9.  Use real tests and verify behavior. Do not claim a feature is
    complete merely because its UI exists.
10. Before each phase, create/update a short plan; after each phase, run
    checks, summarize files/features/tests, and list known limitations.
11. Use dependency versions that are mutually compatible and currently
    supported. Pin versions in the lockfile. Explain major dependency
    choices in `docs/DECISIONS.md`.
12. Do not use generated or placeholder data as if it were the user's
    saved data.
13. Use accessible controls, keyboard navigation, and useful
    empty/error/loading states.
14. Keep user-facing UI copy concise and consistent. All user-facing
    strings should eventually be localizable.
15. Do not build a free-form page design canvas in the MVP. Use
    template-driven, constrained layout configuration first.

## Definition of Done (global)

A feature is complete only when: - It works end-to-end in the packaged
desktop app. - It has automated tests appropriate to its risk. - It
handles empty, invalid, interrupted, and failure states. - It preserves
user data. - It has keyboard and accessibility basics. - It is
documented where architectural behavior is non-obvious. - No lint,
type-check, test, or build errors remain for the relevant scope. - Any
remaining limitations are explicit.

------------------------------------------------------------------------

# 1. Product Summary

## 1.1 Vision

A private, offline-capable desktop application to create, edit, design,
translate, preview, export, and manage professional CVs/resumes. A user
creates structured CV content once and can maintain multiple language
versions, design variants, job-targeted copies, and named historical
revisions.

The product is a document editor and document management tool, not just
a questionnaire that fills a fixed template.

## 1.2 Primary user goals

-   Create a CV from scratch or a template.
-   Edit content with rich text formatting.
-   Organize/reorder sections and entries.
-   Customize page format, columns, typography, colors, margins,
    spacing, and template.
-   Preview output while editing.
-   Detect page overflow and layout issues before export.
-   Export polished, selectable-text PDF.
-   Save projects locally and reopen them later for editing.
-   Create language variants and translate all or selected content.
-   Keep translation aligned with source content without overwriting
    manual translation work.
-   Save named versions, compare versions, and restore prior versions.
-   Create tailored CV variants for different job applications.
-   Export/import a portable project for backup or transfer.

## 1.3 Non-goals for initial release

-   Web-based SaaS or user account system.
-   Cloud sync or collaboration.
-   Online CV hosting/public profile.
-   Automatic job applications.
-   Full Microsoft Word clone.
-   Arbitrary pixel-level design canvas.
-   Guaranteed ATS scoring or job-match accuracy.
-   DOCX round-trip editing in MVP.
-   AI writing assistance in MVP.
-   Online template marketplace.
-   Mobile app.
-   Automatic scraping of job descriptions.
-   Silent online translation or data upload.

## 1.4 Product principles

1.  Local-first and privacy by default.
2.  Content is independent of design.
3.  Structured data plus controlled rich text.
4.  Preview and export should match as closely as technically possible.
5.  Reversible actions and recoverable history.
6.  Stable IDs for content blocks and sections.
7.  Translation preserves structure and formatting.
8.  Explicit user control over automatic changes.
9.  Accessible and keyboard-friendly.
10. Portable data with documented schema and migrations.

------------------------------------------------------------------------

# 2. Platforms and Recommended Stack

## 2.1 Initial target

-   Windows 10/11 x64 as primary target.
-   Architecture should avoid Windows-only assumptions where practical.
-   Linux/macOS builds may be added later, but are not required for MVP
    acceptance.

## 2.2 Stack

-   Desktop shell: Tauri 2
-   Native/backend services: Rust
-   Frontend: React + Vite
-   UI language: JavaScript initially; TypeScript is acceptable if the
    agent finds it materially improves safety and maintainability. Do
    not convert the entire project to TypeScript without documenting the
    decision.
-   Rich text: Tiptap / ProseMirror
-   UI: MUI or a consistent custom component system; select one and
    avoid mixing competing design systems
-   Styling: CSS variables and CSS Modules or a similarly maintainable
    approach
-   State: Zustand for transient UI/editor state; persisted document
    state must have a clear domain/service boundary
-   Local database: SQLite
-   Frontend validation: Zod or equivalent
-   Rust validation: serde + explicit validation layer
-   PDF: Chromium-based HTML/CSS print rendering, preferably through a
    controlled bundled or managed rendering strategy
-   Unit tests: Vitest + Rust tests
-   UI/e2e: Playwright where supported; Tauri-specific smoke tests as
    needed
-   Formatting/lint: ESLint + Prettier + Rustfmt + Clippy

## 2.3 Rendering decision

The UI preview and PDF export must use the same document-to-HTML/CSS
renderer and template definitions. PDF export should run in a controlled
Chromium environment to reduce platform differences. Do not assume the
operating system's WebView is identical across systems.

If the chosen PDF implementation requires a separate Chromium runtime,
make it explicit, version-controlled or securely managed, and
documented. Do not download executable components silently at runtime.

The renderer should be isolated behind an interface so a future renderer
can be substituted without changing content or editor modules.

## 2.4 Architecture overview

``` mermaid
flowchart TD
  UI[React Desktop UI] --> APP[Application / Use Case Layer]
  UI --> EDIT[Rich Text Editor]
  APP --> DOMAIN[CV Domain Model]
  APP --> STORE[Persistence Services]
  APP --> TRANS[Translation Service]
  APP --> HIST[Version / Diff Service]
  APP --> RENDER[Document Renderer]
  EDIT --> DOMAIN
  DOMAIN --> VALID[Validation / Migration]
  STORE --> DB[(SQLite)]
  STORE --> ASSET[Local Asset Store]
  RENDER --> HTML[HTML / CSS Document]
  HTML --> PREVIEW[Live Preview]
  HTML --> PDF[Controlled Chromium PDF Export]
  HIST --> DB
  TRANS --> PROVIDER[Translation Provider Adapter]
```

## 2.5 Layering rules

-   UI components must not directly execute SQL or manipulate filesystem
    paths.
-   Domain types must not depend on React or Tauri.
-   Use-case/application services coordinate workflows.
-   Persistence and native capabilities are behind interfaces.
-   Renderer consumes validated document + layout models and should not
    mutate them.
-   Translation providers receive only explicitly selected text/content.
-   Version history stores immutable snapshots and metadata.
-   Tauri commands validate inputs, enforce safe paths, and return typed
    errors.
-   No business logic should live only in UI event handlers.

------------------------------------------------------------------------

# 3. Information Architecture and Screens

## 3.1 Main navigation

-   Home / Projects
-   CV Editor
-   Layout / Design
-   Languages / Translation
-   Version History / Compare
-   Templates
-   Settings
-   About / Diagnostics

## 3.2 Home / Projects screen

Requirements: - Create new CV. - Create from template. - Open recent
project. - Open project file. - Import portable project. - Search and
sort local projects. - Show project name, last modified, language count,
and optional thumbnail. - Rename, duplicate, archive, and delete
project. - Confirm destructive delete and provide recoverability where
feasible. - Show autosave or unsaved status.

Empty state: explain how to create the first CV and provide a clear
primary action.

## 3.3 Editor screen

Recommended desktop layout: - Top command bar: project name, undo/redo,
save status, language/version selector, preview/export. - Left panel:
section tree and CV content navigation. - Center: editing surface or
structured content editor. - Right panel: selected block/section
properties or layout settings. - Preview panel: live rendered page(s),
collapsible or adjustable. - Bottom/status area: page count, warnings,
current language, save state.

MVP may use a two-pane editor/preview layout rather than three permanent
columns. Avoid overcrowding.

Editor features: - Add/remove/reorder sections. - Add/edit/reorder
entries within sections. - Rich text in summary and descriptive
fields. - Undo/redo. - Keyboard shortcuts. - Autosave. - Preview
refresh. - Selection of language variant. - Content validation
warnings. - Export PDF.

## 3.4 Layout Designer

-   Template selection.
-   Page size: A4 and US Letter initially.
-   Page orientation: portrait initially; landscape may be future.
-   Margins and spacing.
-   One-column and constrained two-column layouts.
-   Section order and column assignment where template supports it.
-   Font family, size scale, line height, heading styles.
-   Color theme and accent color.
-   Photo visibility, size, shape, and placement if template supports
    it.
-   Header/contact display choices.
-   Skill presentation style (plain list, tags, bars; bars should be
    optional and discouraged for ATS-oriented template).
-   Page break rules and section splitting behavior.
-   Reset layout to template defaults.
-   Duplicate layout variant.

All controls should have valid ranges, sensible defaults, and immediate
preview feedback.

## 3.5 Translation Manager

-   Language list and add-language flow.
-   Source language designation.
-   Translate whole CV or selected blocks.
-   Provider selection and configuration.
-   Preview source and target text side by side.
-   Preserve rich-text marks and structure.
-   Show translation state: current, changed-source/stale, missing,
    manually edited, failed.
-   Accept/reject proposed translations.
-   Manual correction.
-   Retry failed translation.
-   Export selected language.
-   Never overwrite manually edited translations without confirmation.

## 3.6 Version History

-   Timeline/list of snapshots.
-   Snapshot date, label, language scope, and note.
-   Create named snapshot.
-   Compare two snapshots.
-   Compare content, layout, language, or complete project.
-   Restore as a new revision (do not destructively erase later
    history).
-   Show changed sections and added/removed/modified content.
-   Side-by-side and inline text diff.
-   Optional future rendered PDF overlay/difference.

## 3.7 Settings

-   Default page size.
-   Default language.
-   Autosave interval and behavior.
-   Local project storage path.
-   Export default directory.
-   Backup/restore.
-   Translation provider settings.
-   Font management/availability.
-   Theme: light/dark/system.
-   Privacy and network behavior.
-   Diagnostics and logs.
-   App update policy (no silent download/install).

------------------------------------------------------------------------

# 4. Core Domain Model

## 4.1 Modeling principles

-   Use stable UUIDs for project, document, section, entry, content
    block, layout, language variant, and snapshot.
-   IDs remain stable when text is edited or a section is reordered.
-   Content is structured and schema-versioned.
-   Rich text is stored as ProseMirror/Tiptap JSON, not raw HTML.
-   Layout references content IDs; it does not duplicate text.
-   Translations map source block IDs to target block IDs and retain
    provenance/status.
-   Dates should be represented consistently; use ISO 8601 strings for
    interchange and UTC timestamps for internal metadata.
-   Store explicit schema versions and migration paths.
-   Keep optional fields optional and distinguish absent from empty
    values.

## 4.2 Main entities

### Project

-   id
-   name
-   createdAt
-   updatedAt
-   schemaVersion
-   defaultLanguage
-   activeDocumentId
-   project-level metadata
-   asset references
-   archive status if applicable

### CV Document / Variant

-   id
-   projectId
-   name (e.g. "Frontend role -- English")
-   languageCode
-   sourceDocumentId or lineage metadata
-   content
-   layoutId
-   createdAt / updatedAt
-   content revision reference
-   optional job-target metadata

### Person Profile

-   fullName
-   professionalTitle
-   email
-   phone
-   location
-   website
-   LinkedIn / GitHub / portfolio links
-   photo asset reference
-   optional fields
-   display preferences per layout

Do not require every field. Users must be able to hide fields they do
not want.

### Section

-   id
-   type
-   title (localized per document)
-   visible
-   order
-   entries
-   optional rich-text intro
-   layout hints

Supported initial types: - profile/header - summary - experience -
education - skills - projects - certifications - languages - interests -
references - custom

### Entry

-   id
-   sectionId
-   type
-   order
-   structured fields
-   rich-text description blocks
-   optional date range
-   optional links
-   visibility

### Rich Text Block

-   id
-   editor JSON document
-   plain-text projection for search/diff/translation
-   content hash
-   optional source/translation relationship

### Layout

-   id
-   name
-   templateId
-   page configuration
-   theme
-   typography
-   section placements
-   column configuration
-   spacing rules
-   page-break rules
-   photo configuration
-   schemaVersion

### Language Variant

-   id
-   documentId
-   languageCode
-   sourceLanguageCode
-   translationProvider
-   translationState
-   block mappings/statuses
-   createdAt / updatedAt

### Snapshot

-   id
-   projectId
-   sequenceNumber
-   label
-   note
-   createdAt
-   source (manual/autosave/release)
-   schemaVersion
-   snapshot payload or content reference
-   content hash
-   parent snapshot ID
-   optional diff summary

## 4.3 Conceptual JSON example

``` json
{
  "schemaVersion": 1,
  "project": {
    "id": "uuid",
    "name": "Software Engineer CV",
    "defaultLanguage": "en"
  },
  "documents": [
    {
      "id": "uuid",
      "name": "Main CV - English",
      "languageCode": "en",
      "content": {
        "profile": {
          "fullName": "Example Name",
          "title": "Software Engineer",
          "summary": {
            "id": "uuid",
            "type": "richText",
            "content": {
              "type": "doc",
              "content": []
            }
          }
        },
        "sections": [
          {
            "id": "uuid",
            "type": "experience",
            "title": "Professional Experience",
            "visible": true,
            "order": 0,
            "entries": [
              {
                "id": "uuid",
                "role": "Frontend Developer",
                "organization": "Example Company",
                "location": "Remote",
                "startDate": "2022-01",
                "endDate": null,
                "description": {
                  "id": "uuid",
                  "type": "richText",
                  "content": {
                    "type": "doc",
                    "content": []
                  }
                }
              }
            ]
          }
        ]
      },
      "layoutId": "uuid"
    }
  ]
}
```

This is illustrative, not a final runtime object. Define formal schemas
and validation before using it in production.

## 4.4 Rich text schema

Use a constrained Tiptap/ProseMirror schema with: - paragraph - heading
(limited levels) - bulletList - orderedList - listItem - hardBreak -
text - bold - italic - underline - link - optional inline code only if
useful; likely exclude from CV output

Potential future nodes: - skillTag - achievement - dateRange - custom
inline label

Avoid arbitrary embedded HTML, scripts, iframes, and unrestricted CSS.

------------------------------------------------------------------------

# 5. Layout and Document Rendering

## 5.1 Content/layout separation

The content model contains meaning and information. The layout model
contains presentation.

Example: - "Professional Experience" is content. - "Place experience in
the left column with 14px section title and 8px item spacing" is
layout. - The renderer combines them into a document.

Changing template must not destroy or rewrite CV content.

## 5.2 Template system

Each template should define: - Template ID and version. - Supported
section types. - Page format. - Grid/column structure. - Header
strategy. - Typography tokens. - Spacing tokens. - Color tokens. -
Section and entry renderers. - Overflow and page-break behavior. -
Supported customization ranges. - ATS suitability notes.

Start with at least: 1. Clean single-column ATS-friendly template. 2.
Modern two-column template. 3. Compact professional template.

Templates should be code-defined initially. A user-importable template
format can be added later with strict validation and no executable code.

## 5.3 Layout configuration

Use constrained layout configuration: - page width/height - margins -
grid columns - column gap - section order - section column - spacing
scale - typography scale - accent palette - visible fields - photo
settings

Do not allow arbitrary positioning in MVP. It creates fragile pagination
and difficult responsive behavior.

## 5.4 Pagination

The renderer must: - Render A4/Letter page boundaries. -
Estimate/measure content height. - Avoid clipping and overlap. - Prefer
keeping headings with following content. - Allow entries to split only
where permitted. - Avoid splitting short sections unnecessarily. -
Detect oversized images and text blocks. - Show overflow warnings in
preview. - Produce stable output for identical
content/layout/fonts/runtime.

For initial release, use Chromium print pagination plus controlled CSS
and pre-export validation. If CSS pagination is insufficient, introduce
a pagination/layout calculation layer rather than patching individual
templates.

## 5.5 Preview

-   Render in a dedicated preview component.
-   Debounce rapid editor changes.
-   Use stable renderer input.
-   Show page boundaries and page count.
-   Provide zoom and fit-to-width.
-   Highlight overflow/unsupported formatting.
-   Avoid expensive full-document re-render on every keystroke where
    possible.
-   Preview must be read-only; editing happens in the editor.

## 5.6 PDF export

Acceptance: - PDF opens in common viewers. - Text remains
selectable/searchable. - Fonts are embedded or substituted
predictably. - Links work. - A4/Letter dimensions are correct. - No
clipping or unexpected blank pages. - Multi-page CV works. - Images are
crisp and correctly sized. - Exported PDF matches preview within
documented rendering constraints.

Export workflow: 1. Validate document/layout. 2. Display actionable
warnings. 3. Freeze a renderer input snapshot. 4. Render HTML/CSS. 5.
Generate PDF in controlled Chromium. 6. Validate output exists and is
non-empty. 7. Report success and offer open-folder/open-file action. 8.
Never overwrite an existing PDF without confirmation or an explicit safe
policy.

------------------------------------------------------------------------

# 6. Persistence, Project Files, and Recovery

## 6.1 SQLite

SQLite stores: - projects - documents/variants - layouts - assets
metadata - translation records - snapshots - recent projects - app
settings - schema migration state

Use transactions for multi-record operations. Enable foreign keys.
Define indexes for project lookup, updated time, language, and snapshot
sequence.

## 6.2 Asset storage

Store photo, logos, and imported images under an app-managed asset
directory. Use generated asset IDs, not raw user filenames as database
identity.

Validate: - file type by content where feasible - size limits - image
dimensions - safe path handling - duplicate imports

Do not permit path traversal or arbitrary file writes through asset IDs.

## 6.3 Project portability

Provide: - Export project archive. - Import project archive. - Backup
database and assets. - Restore from backup. - Validate archive contents
and schema. - Handle missing assets gracefully. - Reject path traversal,
malicious archive entries, excessive decompression size, and unsupported
versions.

Recommended portable archive structure:

``` text
project.cvproj
  manifest.json
  documents/
    document-en.json
    document-fr.json
  layouts/
    layout-modern.json
  assets/
    asset-<uuid>.png
  history/
    snapshots.json
```

The extension may represent a ZIP archive with documented structure.
Keep the archive format versioned and independent from the internal
SQLite schema.

## 6.4 Autosave

-   Autosave after a configurable idle delay (e.g. 1--2 seconds) and on
    safe lifecycle events.
-   Show saving/saved/error state.
-   Save atomically/transactionally.
-   Do not snapshot every keystroke into permanent version history.
-   Provide crash recovery for unsaved editor state where feasible.
-   On conflict or failure, preserve pending changes and explain
    recovery.
-   Avoid saving incomplete invalid state in a way that makes the
    project unreadable; allow draft state with validation warnings.

## 6.5 Backup and restore

-   User-triggered backup.
-   Optional reminder based on project activity.
-   Backup includes database/project data and assets.
-   Restore validates and previews what will be replaced.
-   Never silently overwrite existing project data.
-   Provide a recovery strategy for database corruption (backup,
    integrity check, export).

------------------------------------------------------------------------

# 7. Versioning and Diff

## 7.1 Snapshot model

Snapshots are immutable. A restore creates a new current state and,
ideally, a new snapshot that records the restoration action.

Snapshot types: - Manual named snapshot. - Milestone/release snapshot. -
Optional autosave checkpoint (short retention; not necessarily displayed
in main history).

Each snapshot stores: - ID - project ID - sequence - timestamp -
label/note - schema version - content/layout/translation state - hash -
parent snapshot - source/type

## 7.2 Snapshot policy

-   Manual snapshots retained indefinitely unless user deletes them.
-   Autosave checkpoints are bounded by configurable count/age.
-   Snapshot creation should be explicit or triggered by meaningful
    events, not every keystroke.
-   Show storage usage and allow cleanup of temporary checkpoints.
-   Never delete the only recoverable copy without warning.

## 7.3 Diff types

1.  **Content diff:** changed profile fields, section
    additions/removals/reorder, entry changes, rich-text changes.
2.  **Layout diff:** template, page size, margins, typography, color,
    section placement, visibility.
3.  **Translation diff:** source block changes, target block changes,
    status changes.
4.  **Project diff:** all changes.
5.  **Visual PDF diff:** future feature; rasterize pages and compare
    images, with noise/tolerance handling.

## 7.4 Text diff

Use stable block IDs and a standard diff algorithm (Myers or
equivalent). Render: - additions in green - removals in red -
modifications with word/character-level highlights - unchanged text
neutrally

Accessibility: do not rely on color alone; use labels/icons and
screen-reader text.

## 7.5 Structural diff

-   Added/removed sections.
-   Reordered sections.
-   Added/removed entries.
-   Modified fields.
-   Layout changes.
-   Translation status transitions.

Diff must ignore irrelevant generated metadata (e.g. last-opened
timestamp) unless the user requests full metadata comparison.

## 7.6 Restore

-   Compare current state with selected snapshot.
-   Confirm restore.
-   Restore snapshot as new current content.
-   Preserve newer history.
-   Create restoration snapshot/event.
-   Ensure restore can be undone by restoring another snapshot.

------------------------------------------------------------------------

# 8. Translation Architecture

## 8.1 Translation model

Each language variant has: - language code (BCP 47 where applicable) -
source language - source document/block references - target block IDs -
provider/method - last translated source hash - current target hash -
status - manual-edit flag - last translated time

Statuses: - missing - current - stale (source changed) -
manually-edited - pending - failed - reviewed

## 8.2 Translation workflow

1.  User selects source and target language.
2.  User selects whole document or specific blocks.
3.  Show data-transfer disclosure if provider is online.
4.  Provider receives only selected text and required context.
5.  Provider returns translation.
6.  Validate response structure.
7.  Preserve formatting by translating text nodes/segments and
    reassembling original marks/nodes.
8.  Show proposed translation.
9.  User accepts or edits.
10. Persist translation and source hash.
11. Mark stale when source block changes later.

## 8.3 Translation providers

Create a provider interface with: - provider ID - display name -
supported languages - offline/online classification - availability
check - translate batch operation - cancellation - error mapping -
rate/size limits - configuration validation

Initial implementation: - Manual translation workflow always
available. - One provider may be integrated after core editor is
stable. - Do not couple translation logic to a specific vendor. - Local
LLM and offline translation are future providers.

## 8.4 Translation safeguards

-   Never overwrite target content without preview/confirmation.
-   Keep source text immutable during a translation job.
-   Translation should not change section IDs, entry IDs, or layout IDs.
-   Preserve links, formatting, lists, and inline structural elements.
-   Handle untranslated blocks.
-   Support cancellation and retry.
-   Show partial failure without losing successful results.
-   Do not translate email addresses, URLs, company/product names,
    dates, or user-selected protected terms unless requested.
-   Offer glossary/protected-term support later.

------------------------------------------------------------------------

# 9. Application Services and Use Cases

Define use-case services for:

-   CreateProject
-   OpenProject
-   SaveProject
-   RenameProject
-   DuplicateProject
-   DeleteProject
-   ImportProject
-   ExportProject
-   CreateDocumentVariant
-   UpdateProfile
-   AddSection
-   UpdateSection
-   ReorderSections
-   AddEntry
-   UpdateEntry
-   DeleteEntry
-   UpdateRichText
-   UpdateLayout
-   ApplyTemplate
-   RenderPreview
-   ValidateDocument
-   ExportPdf
-   AddLanguage
-   TranslateBlocks
-   AcceptTranslation
-   MarkTranslationReviewed
-   CreateSnapshot
-   ListSnapshots
-   CompareSnapshots
-   RestoreSnapshot
-   BackupData
-   RestoreBackup

Each use case: - validates inputs - performs domain operation - persists
changes - returns typed result - reports recoverable errors - has tests

------------------------------------------------------------------------

# 10. Suggested Repository Structure

``` text
cv-studio/
  README.md
  CONTRIBUTING.md
  LICENSE
  package.json
  pnpm-lock.yaml
  vite.config.js
  index.html
  eslint.config.js
  .prettierrc
  .gitignore

  docs/
    PRODUCT_SPEC.md
    ARCHITECTURE.md
    DATA_MODEL.md
    RENDERING.md
    TRANSLATION.md
    VERSIONING.md
    SECURITY_PRIVACY.md
    TESTING.md
    DECISIONS.md
    ROADMAP.md

  src/
    app/
      App.jsx
      routes/
      providers/
      error-boundary/
      bootstrap/
    components/
      common/
      dialogs/
      forms/
      toolbar/
      empty-states/
    features/
      projects/
        components/
        hooks/
        services/
        state/
      editor/
        components/
        commands/
        extensions/
        services/
        state/
      sections/
        components/
        schemas/
        services/
      layout-designer/
        components/
        schemas/
        services/
      preview/
        components/
        renderer/
        styles/
        services/
      export/
        components/
        services/
      translation/
        components/
        providers/
        services/
        state/
      history/
        components/
        diff/
        services/
      templates/
        definitions/
        components/
      settings/
        components/
        services/
    domain/
      project/
      document/
      section/
      rich-text/
      layout/
      translation/
      snapshot/
      validation/
      errors/
    infrastructure/
      persistence/
      filesystem/
      assets/
      logging/
      platform/
    shared/
      constants/
      utils/
      types/
      hooks/
      styles/
      localization/

  src-tauri/
    Cargo.toml
    tauri.conf.json
    capabilities/
    permissions/
    src/
      main.rs
      lib.rs
      commands/
      services/
      domain/
      persistence/
      filesystem/
      export/
      validation/
      migrations/
      errors/

  tests/
    unit/
    integration/
    e2e/
    fixtures/
      sample-project/
      sample-documents/
      sample-layouts/
      fonts/

  scripts/
    dev/
    build/
    test/
```

The agent may adjust this structure if it improves maintainability, but
must document meaningful changes. Avoid creating empty folders/modules
for every future feature before they are needed.

------------------------------------------------------------------------

# 11. UI/UX Requirements

## 11.1 Design principles

-   Professional, restrained, modern desktop UI.
-   Prioritize editor space and preview legibility.
-   Avoid excessive nested dialogs.
-   Use clear typography and spacing.
-   Keep primary actions visible.
-   Responsive to typical laptop screens and desktop monitors.
-   Support resizing and collapsing panels.
-   Avoid modal dialogs for routine formatting and layout changes.

## 11.2 Keyboard shortcuts

Initial shortcuts: - Ctrl+N: new project - Ctrl+O: open project -
Ctrl+S: save - Ctrl+Z: undo - Ctrl+Y / Ctrl+Shift+Z: redo - Ctrl+P:
export/print dialog - Ctrl+F: search document - Ctrl+Shift+S: create
named snapshot / Save As, depending on product convention - Escape:
close popover/dialog or cancel current operation - Standard text
formatting shortcuts inside rich-text editor

Avoid shortcut collisions with editor/browser conventions.

## 11.3 Accessibility

-   Keyboard-accessible menus, tabs, dialogs, and editor controls.
-   Visible focus.
-   Accessible labels.
-   Screen-reader-friendly status and warnings.
-   Contrast compliant with WCAG AA where practical.
-   Diff communicates status beyond color.
-   Respect reduced motion.
-   Tooltips should not be the only source of important information.

## 11.4 Error UX

Errors must: - explain what happened in plain language - identify what
action failed - indicate whether user data is safe - offer a next step
where possible - provide technical detail in logs/diagnostics - avoid
exposing sensitive CV content in logs

------------------------------------------------------------------------

# 12. Security, Privacy, and Reliability

## 12.1 Local-first privacy

-   No telemetry by default.
-   No remote backup by default.
-   No cloud account.
-   No network calls on app startup unless essential and disclosed.
-   Translation calls require explicit user action.
-   Show provider, destination, and scope of data sent.
-   Do not log document text, emails, phone numbers, or API keys.
-   Store API keys in OS secure storage where available, not SQLite
    plaintext or project archive.
-   Portable project export must not contain provider secrets.

## 12.2 Filesystem safety

-   Validate all native command arguments.
-   Restrict writes to intended app/project/export directories or
    explicit user-selected paths.
-   Normalize and validate paths.
-   Prevent traversal and symlink escape where applicable.
-   Avoid arbitrary command execution.
-   Never accept a renderer-supplied path without validation.
-   Handle long paths and Unicode filenames.
-   Use atomic write/rename patterns where possible.

## 12.3 Renderer security

-   Render user text as text, not executable HTML.
-   Sanitize links and imported rich-text data.
-   Disallow scripts and unsafe external resources.
-   Restrict CSS to application/template definitions.
-   Disable network access for local renderer content unless explicitly
    required.
-   Avoid arbitrary URL fetching for images.
-   Imported project files must be treated as untrusted.

## 12.4 Reliability

-   SQLite transactions.
-   Schema migration tests.
-   Recovery after interrupted save/export.
-   Validate project archive before import.
-   Preserve original project when import or migration fails.
-   Back up before destructive migration.
-   Provide integrity check/diagnostics.
-   Test large documents and unusual content.
-   Ensure PDF export failure does not corrupt saved CV.

------------------------------------------------------------------------

# 13. Validation Rules

## 13.1 Document validation

Warnings, not blockers, for: - Missing contact details. - Empty
summary. - Empty experience description. - Missing dates. - Inconsistent
date ranges. - Unusually long CV. - Skill proficiency visualizations
that may be ATS-unfriendly. - Missing translation. - Stale
translation. - Overflow. - Missing asset. - Unsupported rich-text
node. - Font unavailable/substituted.

Errors/blockers: - Invalid schema. - Duplicate IDs where uniqueness
required. - Invalid layout references. - Invalid or unsafe link
format. - Corrupt asset reference. - Unsupported project schema with no
migration path.

## 13.2 Date handling

-   Support year/month precision.
-   Allow "Present" for current roles.
-   Avoid forcing exact day when CV data normally uses month/year.
-   Validate end date not before start date.
-   Render date according to selected language and format.
-   Preserve date values independently from display text.

------------------------------------------------------------------------

# 14. Testing Strategy

## 14.1 Unit tests

-   Schema validation.
-   Rich-text serialization and normalization.
-   Domain operations.
-   Section ordering.
-   Layout constraints.
-   Translation status calculation.
-   Source hash/stale detection.
-   Snapshot creation and restore.
-   Structural and text diff.
-   Project archive validation.
-   Path and asset validation.
-   Date formatting.
-   Renderer input normalization.

## 14.2 Integration tests

-   Create/save/open project.
-   SQLite migrations.
-   Import/export project archive.
-   Asset persistence.
-   Autosave and crash recovery behavior.
-   Create language variant.
-   Translation provider mocked response and failures.
-   Snapshot/restore.
-   Render HTML and export PDF.
-   Export cancellation/error handling.

## 14.3 E2E tests

-   Create project from template.
-   Add profile and experience.
-   Rich-text format description.
-   Reorder section.
-   Change layout.
-   Preview.
-   Export PDF.
-   Close and reopen.
-   Create snapshot.
-   Modify content and compare.
-   Restore snapshot.
-   Add language and accept translation.
-   Export translated PDF.

## 14.4 PDF regression tests

Create deterministic fixture documents: - One-page CV. - Two-page CV. -
Long experience list. - Long rich-text description. - Unicode and
accents. - URLs and email. - Missing photo. - Large photo. - Narrow
two-column layout. - Font substitution. - Different language with longer
text. - Page-break edge cases.

Test: - PDF dimensions. - Page count. - Extractable text. - Link
presence. - Overflow/clipping. - Optional visual snapshot comparison
with tolerance.

------------------------------------------------------------------------

# 15. Acceptance Criteria

## MVP acceptance

The MVP is acceptable when:

1.  User can create a CV project from a template.
2.  User can add/edit profile, summary, experience, education, skills,
    projects, languages, and custom sections.
3.  Rich text supports bold, italic, underline, lists, links, and
    headings.
4.  User can reorder sections and entries.
5.  User can choose at least two templates.
6.  User can change basic typography, accent color, page size, and
    margins.
7.  Preview updates as content/layout changes.
8.  Preview shows page count and warns about overflow.
9.  PDF export produces valid multi-page A4/Letter PDF with selectable
    text and working links.
10. User can save, close, reopen, rename, duplicate, and delete a
    project.
11. Autosave status is visible and errors do not silently discard data.
12. Project data remains local.
13. Project can be exported to and imported from a portable archive.
14. Unit/integration tests cover core domain and persistence.
15. A packaged Windows build can be installed and launched.

## Translation acceptance

1.  User can create at least one additional language variant.
2.  Manual translation is supported even without network.
3.  A configured provider can translate selected blocks.
4.  Rich-text formatting and structure are preserved.
5.  Source changes mark translations stale.
6.  Manual target edits are not overwritten without confirmation.
7.  Provider errors and cancellation do not lose existing content.
8.  User can export a chosen language.

## Versioning acceptance

1.  User can create named snapshots.
2.  Snapshot is immutable.
3.  User can compare two snapshots.
4.  Diff shows added, removed, modified, and reordered sections/entries.
5.  Rich-text changes are shown at word/character level where practical.
6.  User can restore an earlier snapshot.
7.  Restore preserves later history and creates a recoverable new state.

------------------------------------------------------------------------

# 16. Implementation Roadmap / Agent Backlog

Implement in vertical slices. Do not build all UI first and connect
persistence later.

## Phase 0 --- Project foundation

Tasks: - Inspect environment and toolchain. - Initialize Tauri + React +
Vite. - Set up lint, format, tests, build scripts. - Establish app
shell, navigation, error handling. - Establish Rust command boundary and
typed errors. - Create docs/DECISIONS.md. - Create CI workflow if
repository is hosted. - Add dependency/license inventory.

Deliverable: - Runnable blank desktop app with test and build commands.

Exit checks: - App starts in dev and packaged build. - Frontend tests
and Rust checks run. - No secrets or user data in repo.

## Phase 1 --- Domain model and persistence

Tasks: - Define schema-versioned project/document/layout models. -
Define rich-text serialization. - Define validation. - SQLite migrations
and repositories. - Project CRUD. - Asset service. - Autosave. - Sample
fixture project. - Recovery and error states.

Deliverable: - User can create, save, open, rename, duplicate, and
delete a project with structured content.

Exit checks: - Data survives restart. - Migration and repository tests
pass. - Save failure is visible and recoverable.

## Phase 2 --- Structured editor

Tasks: - Editor screen. - Profile form. - Section tree. - Section and
entry CRUD. - Reordering. - Tiptap rich-text integration. - Undo/redo. -
Keyboard navigation. - Autosave integration. - Content validation
messages.

Deliverable: - User can create a complete editable CV without
rendering/PDF yet.

Exit checks: - Structured data persists. - Rich text round-trips. -
Reordering preserves IDs/content.

## Phase 3 --- Template renderer and preview

Tasks: - Renderer input model. - Template registry. - CSS tokens. -
First single-column template. - First two-column template. - Page
size/margins. - Preview pane. - Page count. - Overflow detection. -
Layout controls. - Renderer tests and fixtures.

Deliverable: - A CV renders consistently in live preview.

Exit checks: - Changing content/layout updates preview. - Templates do
not mutate document content. - Preview shows warnings for known overflow
cases.

## Phase 4 --- PDF export

Tasks: - Controlled Chromium PDF pipeline. - Export dialog. -
A4/Letter. - Font handling. - Hyperlinks. - Multi-page rendering. -
Export validation. - File overwrite confirmation. - PDF regression
fixtures.

Deliverable: - Reliable PDF export.

Exit checks: - PDF text selectable. - Page dimensions correct. - No
major clipping on fixtures. - Preview/export parity documented and
tested.

## Phase 5 --- Portable projects and backup

Tasks: - Define archive manifest and format. - Export project archive. -
Import project archive. - Asset bundling. - Schema compatibility
checks. - Safe archive extraction. - Backup/restore UI. - Integrity
validation.

Deliverable: - User can transfer/backup projects safely.

Exit checks: - Round-trip archive preserves content, layout, languages,
and assets. - Invalid archives are rejected safely. - Existing projects
are not overwritten silently.

## Phase 6 --- Translation

Tasks: - Language variant data model. - Translation status model. -
Manual translation UI. - Provider abstraction. - Provider
configuration. - Integrate one selected translation provider. -
Rich-text segment translation. - Stale-source detection. - Proposed
translation review/acceptance. - Failure/cancel handling. - Translation
tests.

Deliverable: - User can maintain and export multiple language variants.

Exit checks: - Formatting and IDs preserved. - Changed source marks
target stale. - Manual target edits are protected. - Network use is
explicit and disclosed.

## Phase 7 --- Versioning and diff

Tasks: - Snapshot model and persistence. - Named snapshots. - Snapshot
list/timeline. - Content snapshot generation. - Structural diff. -
Rich-text diff. - Layout diff. - Compare UI. - Restore workflow. -
Snapshot retention policy.

Deliverable: - User can inspect and restore historical CV revisions.

Exit checks: - Snapshot immutable. - Diff correctly identifies
changes. - Restore is reversible and does not erase newer history.

## Phase 8 --- Polish and release

Tasks: - Keyboard shortcut pass. - Accessibility pass. - Localization of
UI strings. - Error UX. - Performance profiling. - Large-document
tests. - Windows installer. - App icon and metadata. - Update/privacy
policy. - User guide. - Release checklist. - Dependency/security audit.

Deliverable: - Release candidate Windows application.

Exit checks: - Full acceptance suite passes. - Packaged app works on a
clean Windows environment. - Backup and recovery instructions
documented.

------------------------------------------------------------------------

# 17. Agent Workflow and Commands

The agent should establish and document equivalent commands for:

-   install dependencies
-   dev
-   frontend lint
-   frontend format check
-   frontend unit tests
-   Rust format check
-   Rust lint/check
-   integration tests
-   e2e tests
-   build frontend
-   build desktop app
-   package installer

Prefer a single documented command for common verification, such as
`pnpm verify`, which runs relevant checks. Keep individual commands
available for diagnosis.

At each milestone, the agent should report: - Completed requirements. -
Files/modules added or changed. - Architecture decisions. - Tests run
and results. - Build/package status. - Known issues and deferred
requirements. - Next milestone plan.

Do not use "feature complete" if only a mock UI exists.

------------------------------------------------------------------------

# 18. Initial Agent Prompt

Use the following prompt when handing this specification to your coding
agent:

> You are the lead engineer implementing a local-first desktop CV/Resume
> Builder. Read `docs/PRODUCT_SPEC.md` completely before making changes.
>
> Your first task is planning and architecture validation, not immediate
> feature coding. Inspect the repository and local environment, then
> produce: 1. A concise implementation plan. 2. Proposed architecture
> and module boundaries. 3. Dependency choices with reasons. 4. Risks
> and decisions needing resolution. 5. Milestone breakdown mapped to
> this specification.
>
> After the plan is approved or the repository owner directs
> implementation, execute Phase 0 and Phase 1 as small, verifiable
> vertical slices. Keep the app runnable and tests passing.
>
> Do not implement all features in one giant change. Do not replace
> structured CV data with raw HTML. Do not couple content to templates.
> Do not make network calls or send CV data without explicit user
> consent. Do not silently discard, overwrite, or migrate user data.
>
> Follow the acceptance criteria, update the docs and decision log, run
> tests and builds, and report exactly what is implemented versus
> pending. If a requirement is ambiguous or technically risky, document
> the alternatives and recommendation before committing to a design.

------------------------------------------------------------------------

# 19. Decisions to Resolve Before or During Early Implementation

These are the only major choices not fully locked by this specification:

1.  **PDF runtime:** bundled Chromium, managed local Chromium, or
    another controlled renderer. Prefer deterministic rendering and
    offline operation.
2.  **Project persistence:** SQLite as active store plus portable
    archive, versus direct folder-based project editing. Recommended:
    SQLite + archive.
3.  **Translation provider:** choose one provider for initial
    integration only after core document editing works. Manual
    translation must always be available.
4.  **UI language:** English first, with all UI strings prepared for
    localization.
5.  **TypeScript:** use JavaScript for initial velocity or TypeScript
    for schema-heavy domain safety. Make a reasoned choice; do not mix
    styles inconsistently.
6.  **Snapshot granularity:** full snapshots first for correctness;
    optimize to deduplicated/incremental storage only if measured size
    warrants it.
7.  **Template extensibility:** code-defined templates in MVP; validated
    import format later.
8.  **ATS-friendly export:** define a clean single-column template and
    avoid unsupported promises about external ATS systems.

The agent should make these decisions explicit in `docs/DECISIONS.md`,
with date, context, options, decision, and consequences.

------------------------------------------------------------------------

# 20. Final Product Quality Bar

The product should feel like a reliable desktop document tool, not a
fragile web form wrapped in a desktop window.

Prioritize: - Correct data preservation. - Editing comfort. - Good
typography and page layout. - Preview/export consistency. - Stable
translation relationships. - Useful version diffs. - Clear privacy
boundaries. - Portable project data. - Maintainable architecture.

A smaller, polished editor with a strong document model is better than a
large feature list built on unstable rendering and storage.

**Implementation order:** foundation → structured content → editor →
renderer/preview → PDF → portable storage → translation → versioning →
polish/release.
