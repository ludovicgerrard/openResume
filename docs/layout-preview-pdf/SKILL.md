---
name: layout-preview-pdf
description: Templates, section ordering, A4 preview and PDF export. Use for any visual layout, page break or print work.
---

# Layout, preview, PDF
- One renderer (validated content + layout to HTML/CSS) serves both preview and PDF, behind an interface, so they match. Never assume the OS WebView renders identically — PDF runs in a controlled Chromium (DECISIONS.md D-003).
- Templates (code-defined): clean single-column ATS-friendly (default), modern two-column, compact professional. Each template defines supported section types, grid, typography/spacing/colour tokens, overflow and page-break behaviour, and supported customization ranges.
- Settings: section order and column, font, size, margins, accent colour, spacing, photo visibility/placement where supported. Fonts bundled/embedded locally; no network fetching.
- Preview at real A4 or Letter size, with zoom/fit-to-width, visible page breaks, page count, and overflow warnings. Preview is read-only; editing happens in the editor.
- Pagination: keep headings with following content, avoid splitting entries/short sections unnecessarily, allow splits only where the template permits, no clipping or blank pages.
- Export workflow: validate → show warnings → freeze a renderer-input snapshot → render → generate PDF → verify non-empty output → offer open file/folder. Never overwrite an existing PDF without confirmation. Text must stay selectable with working links.

Done when: 1, 2 and 3 page fixture samples (SDD §14.4) look the same in preview and PDF, with correct dimensions, and extracted PDF text reads in the right order.
