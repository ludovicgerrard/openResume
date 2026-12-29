---
name: rich-text-editing
description: TipTap editor setup, toolbar, paste handling and paragraph or list spacing. Use for any text editing work in the CV builder.
---

# Rich text
- Allow only paragraph, bold, italic, underline, link, bullet and numbered lists. A small schema protects the layout.
- Use TipTap for entry bodies; plain inputs for dates and names.
- Save editor output as JSON, not HTML.
- Spacing: CSS variables for paragraph gap, list item gap and line height; global values with per-section override. Presets: compact, normal, airy.
- Sanitize pasted content and allow only http, https and mailto links.

Done when: undo works, pasting from Word keeps lists and drops styling, content is identical after reload.
