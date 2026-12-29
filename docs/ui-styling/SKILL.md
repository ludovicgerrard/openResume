---
name: ui-styling
description: MUI app UI styling and strict separation from CV template styles. Use for any styling, theming, component or template work.
---

# Styling
## Two separate style systems
- App UI: MUI only (no Tailwind/shadcn or competing systems — DECISIONS.md D-007), theme tokens exposed as CSS variables prefixed --app-, light/dark/system themes. Accessible controls, visible focus, keyboard navigation (SDD §11).
- CV templates: plain renderer-owned CSS, tokens prefixed --cv-, always rendered the same in either app theme. No MUI components or app-theme values inside the CV document.
- Preview is a dedicated read-only view of the renderer's HTML/CSS document, scoped under a template root element so app styles cannot leak in; PDF uses that same document via controlled Chromium.
- User layout settings change only --cv- tokens.

## Modern CSS
Use grid, subgrid, container queries, nesting, :has() and oklch(), after checking the target browser/webview (Tauri) supports them.
Use subtle motion only and respect reduced motion.

Done when: switching app theme leaves the preview and exported PDF unchanged.
