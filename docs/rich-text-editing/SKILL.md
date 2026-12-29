---
name: rich-text-editing
description: TipTap editor setup, toolbar, paste handling and paragraph or list spacing. Use for any text editing work in the CV builder.
---

# Rich text
- Constrained TipTap/ProseMirror schema only: paragraph, limited headings, bullet/ordered lists with list items, hard break, text, bold, italic, underline, link. No arbitrary HTML, scripts, iframes or unrestricted CSS; inline code excluded unless a template genuinely needs it. A small schema protects the layout.
- Use TipTap for entry bodies and summary; plain inputs for dates and names. Dates are structured values (ISO 8601, month precision, "Present" allowed), formatted per language at render time.
- Store a RichTextBlock as editor JSON (never HTML) plus a plain-text projection (for search/diff/translation) and a content hash.
- Spacing: --cv- CSS variables for paragraph gap, list item gap and line height; global values with per-section override. Presets: compact, normal, airy.
- Sanitize pasted and imported content (pasting from Word keeps lists, drops styling) and allow only http, https and mailto links, rendered as text never executable markup.

Done when: undo works, pasting from Word keeps lists and drops styling, content is identical after reload, and invalid/unsupported nodes in imported data are reported not silently kept.
