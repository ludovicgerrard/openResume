import AccountTreeIcon from "@mui/icons-material/AccountTree";
import DescriptionIcon from "@mui/icons-material/Description";
import DesignServicesIcon from "@mui/icons-material/DesignServices";
import HistoryIcon from "@mui/icons-material/History";
import HomeIcon from "@mui/icons-material/Home";
import LanguageIcon from "@mui/icons-material/Language";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import SettingsIcon from "@mui/icons-material/Settings";
import WidgetsIcon from "@mui/icons-material/Widgets";
import InfoIcon from "@mui/icons-material/Info";
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart";
import {
  Alert,
  AppBar,
  Box,
  Button,
  CssBaseline,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  ThemeProvider,
  Toolbar,
  Typography,
  useColorScheme,
} from "@mui/material";
import { useState, type ComponentType } from "react";
import { pingBackend } from "../infrastructure/tauri";
import { ErrorBoundary } from "./ErrorBoundary";
import { appTheme } from "./theme";

interface NavSection {
  id: string;
  label: string;
  phase: string;
  icon: ComponentType;
}

/** Main navigation per SDD §3.1. Screens arrive in their roadmap phases. */
const NAV_SECTIONS: NavSection[] = [
  { id: "home", label: "Home / Projects", phase: "Phase 1", icon: HomeIcon },
  { id: "editor", label: "CV Editor", phase: "Phase 2", icon: DescriptionIcon },
  { id: "layout", label: "Layout / Design", phase: "Phase 3", icon: DesignServicesIcon },
  { id: "languages", label: "Languages / Translation", phase: "Phase 6", icon: LanguageIcon },
  { id: "history", label: "Version History / Compare", phase: "Phase 7", icon: HistoryIcon },
  { id: "templates", label: "Templates", phase: "Phase 3", icon: WidgetsIcon },
  { id: "settings", label: "Settings", phase: "Phase 1+", icon: SettingsIcon },
  { id: "about", label: "About / Diagnostics", phase: "Phase 0", icon: MonitorHeartIcon },
  { id: "structure", label: "App structure", phase: "Phase 0", icon: AccountTreeIcon },
];

function ThemeModeButton() {
  const { mode, setMode } = useColorScheme();
  const nextMode = mode === "dark" ? "light" : "dark";
  return (
    <IconButton
      color="inherit"
      aria-label={`Switch to ${nextMode} theme`}
      onClick={() => setMode(nextMode)}
    >
      {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
    </IconButton>
  );
}

type PingState =
  | { kind: "idle" }
  | { kind: "pending" }
  | { kind: "ok"; message: string }
  | { kind: "error"; message: string };

function DiagnosticsPanel() {
  const [ping, setPing] = useState<PingState>({ kind: "idle" });

  const handlePing = async () => {
    setPing({ kind: "pending" });
    try {
      const response = await pingBackend();
      setPing({
        kind: "ok",
        message: `Rust backend responded: ${response.app} v${response.version} (${response.status})`,
      });
    } catch {
      setPing({
        kind: "error",
        message:
          "Rust backend unavailable. Run the debug exe directly: scripts/dev-wsl.sh (WSL) or scripts/dev-windows.ps1 (Windows) — no browser/Vite dev server.",
      });
    }
  };

  return (
    <Stack spacing={2} sx={{ maxWidth: 640 }}>
      <Typography variant="h6">About / Diagnostics</Typography>
      <Typography variant="body2" color="text.secondary">
        Phase 0 shell: navigation, theming, error boundary, and the typed TypeScript ↔ Rust command
        boundary. No CV data is loaded or sent anywhere by this screen.
      </Typography>
      <Box>
        <Button variant="contained" onClick={handlePing} disabled={ping.kind === "pending"}>
          {ping.kind === "pending" ? "Checking…" : "Check Rust backend"}
        </Button>
      </Box>
      {ping.kind === "ok" && <Alert severity="success">{ping.message}</Alert>}
      {ping.kind === "error" && <Alert severity="warning">{ping.message}</Alert>}
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <InfoIcon fontSize="small" color="action" />
          <Typography variant="body2">
            Working title “CV Studio” (configurable branding, SDD §1). App theme changes never
            affect CV preview or PDF output.
          </Typography>
        </Stack>
      </Paper>
    </Stack>
  );
}

function AppShell() {
  const [activeId, setActiveId] = useState("about");
  const active = NAV_SECTIONS.find((section) => section.id === activeId) ?? NAV_SECTIONS[0];

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Box sx={{ width: 280, flexShrink: 0, borderRight: 1, borderColor: "divider" }}>
        <Toolbar>
          <Typography variant="h6" noWrap>
            CV Studio
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <ThemeModeButton />
        </Toolbar>
        <List aria-label="Main navigation" disablePadding>
          {NAV_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <ListItemButton
                key={section.id}
                selected={section.id === activeId}
                onClick={() => setActiveId(section.id)}
              >
                <ListItemIcon>
                  <Icon />
                </ListItemIcon>
                <ListItemText primary={section.label} secondary={section.phase} />
              </ListItemButton>
            );
          })}
        </List>
      </Box>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <AppBar position="static" color="default" elevation={0}>
          <Toolbar>
            <Typography variant="subtitle1">{active.label}</Typography>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: 3 }}>
          {active.id === "about" ? (
            <DiagnosticsPanel />
          ) : (
            <Stack spacing={2} sx={{ maxWidth: 640 }}>
              <Typography variant="h6">{active.label}</Typography>
              <Alert severity="info">
                This screen arrives in {active.phase}. Phase 0 provides the shell, navigation,
                theming, and the Rust command boundary only — see docs/ROADMAP.md.
              </Alert>
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={appTheme} defaultMode="system">
      <CssBaseline />
      <ErrorBoundary>
        <AppShell />
      </ErrorBoundary>
    </ThemeProvider>
  );
}
