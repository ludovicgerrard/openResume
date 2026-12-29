import { createTheme } from "@mui/material/styles";

/**
 * App-shell theme only (DECISIONS.md D-007). Tokens are emitted as CSS
 * variables prefixed `--app-`. CV template styles never use this theme;
 * they are renderer-owned `--cv-` CSS (see docs/ui-styling/SKILL.md).
 */
export const appTheme = createTheme({
  cssVariables: {
    colorSchemeSelector: "data",
    cssVarPrefix: "app",
  },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#1565c0" },
      },
    },
    dark: {
      palette: {
        primary: { main: "#90caf9" },
      },
    },
  },
});
