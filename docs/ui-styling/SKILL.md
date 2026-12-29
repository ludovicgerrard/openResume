---
name: ui-styling
description: Modern CSS for the app interface and strict separation from CV template styles. Use for any styling, theming, component or template work.
---

# Styling
## Two separate style systems
- App UI: Tailwind and shadcn/ui (React), light and dark themes, app tokens prefixed --app-.
- CV templates: plain scoped CSS, tokens prefixed --cv-, always rendered the same in either app theme.
- Render the CV in an iframe so app styles (including Tailwind's reset) cannot leak in. Preview and PDF use that same document.
- User layout settings change only --cv- tokens.

## Modern CSS
Use grid, subgrid, container queries, nesting, :has() and oklch(), after checking the target browser or webview supports them.
Use subtle motion only and respect reduced motion.

Done when: switching app theme leaves the preview and exported PDF unchanged.
