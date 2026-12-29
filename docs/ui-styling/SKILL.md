---
name: ui-styling
description: Tailwind/shadcn-style app UI and strict separation from CV template styles. Use for any styling, theming, component or template work.
---

# Styling
## Two separate style systems
- App UI: Tailwind CSS v4 (Vite plugin, CSS-first config) + shadcn-style components owned in `src/components/ui.tsx` (cva variants, clsx + tailwind-merge), `lucide-react` icons. No MUI/Emotion (DECISIONS.md D-012, OpenDM pattern). App tokens are CSS variables (`--app-*`) mapped via `@theme inline`; light/dark via the `.dark` class on `<html>`. Accessible controls, visible focus, keyboard navigation (SDD §11).
- CV templates/preview: plain semantic HTML with Tailwind layout classes only where safe, fixed print colours, and the document's `--cv-accent` variable. Never app-theme tokens or app components inside the CV document.
- Preview is a dedicated read-only rendering of the same document structure that print/PDF will use. User layout settings change only CV styling values (accent, spacing, page size), never app theme.

## Modern CSS
Use grid, container queries, nesting, :has() and oklch() (the app theme is oklch-based), after checking the target WebView supports them.
Use subtle motion only and respect reduced motion.

Done when: switching app theme leaves the preview and exported PDF unchanged.
