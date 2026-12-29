#!/usr/bin/env bash
# Resume Studio — fast local DEBUG loop from WSL (OpenDM pattern, agent.md §9.2).
#
# No browser, no Vite dev server, no CI: build the frontend into dist/
# (embedded into the exe at compile time), incremental `cargo build`
# (debug profile, windows-gnu cross-compile), then launch the debug exe
# directly on the Windows host via WSL interop.
#
# Usage:
#   scripts/dev-wsl.sh              build + launch attached (terminal = debug console, Ctrl+C stops)
#   scripts/dev-wsl.sh --background build + launch detached (best-effort; may die with the shell)
#   scripts/dev-wsl.sh --no-launch  build only
#
# Debug surface (debug builds only): console-subsystem exe + F12 DevTools.
# Release builds are GUI-subsystem with no DevTools/log surface.
# Stop:  /mnt/c/Windows/System32/taskkill.exe /IM resume-studio.exe /F
set -euo pipefail

cd "$(dirname "$0")/.."

TARGET="x86_64-pc-windows-gnu"
EXE="src-tauri/target/$TARGET/debug/resume-studio.exe"
TASKKILL="/mnt/c/Windows/System32/taskkill.exe"
MODE="foreground"
case "${1:-}" in
  --foreground) MODE="foreground" ;;
  --background) MODE="background" ;;
  --no-launch)  MODE="none" ;;
  "")           ;;
  *) echo "unknown option: $1" >&2; exit 2 ;;
esac

echo "== 1/3 frontend build (embedded into the exe) =="
pnpm build

echo "== 2/3 kill old instance + incremental debug build =="
if [ -x "$TASKKILL" ]; then
  "$TASKKILL" /IM resume-studio.exe /F >/dev/null 2>&1 || true
fi
cargo build --manifest-path src-tauri/Cargo.toml --bin resume-studio --target "$TARGET"

if [ "$MODE" = "none" ]; then
  echo "Built: $EXE (not launched)"
  exit 0
fi

echo "== 3/3 launch debug exe =="
# Launch from NTFS, not the WSL (9P) filesystem: loading a fresh ~200 MB
# exe over 9P roughly doubles launch time vs native NTFS. The copy is
# also the folder to Defender-exclude (scripts/defender-exclusion.ps1).
WINUSER=$(powershell.exe -NoProfile -Command "[System.Security.Principal.WindowsIdentity]::GetCurrent().Name" 2>/dev/null | tr -d '\r' | sed 's/.*\\//')
if [ -z "$WINUSER" ]; then
  WINUSER=$(ls /mnt/c/Users 2>/dev/null | grep -v -E '^(Public|Default|All Users|desktop\.ini|defaultuser0)$' | head -1)
fi
EXE_NTFS="$EXE"
if [ -n "$WINUSER" ] && [ -d "/mnt/c/Users/$WINUSER" ]; then
  NTFS_DIR="/mnt/c/Users/$WINUSER/resume-dev"
  mkdir -p "$NTFS_DIR"
  cp "$EXE" "$NTFS_DIR/"
  cp "src-tauri/target/$TARGET/debug/WebView2Loader.dll" "$NTFS_DIR/" 2>/dev/null || true
  EXE_NTFS="$NTFS_DIR/resume-studio.exe"
  echo "Copied exe to NTFS: $EXE_NTFS"
fi

# Launch via Windows-side Start-Process, NOT by exec-ing the exe through
# WSL interop: interop process creation for a ~200 MB binary takes
# ~15 s, while Start-Process from Windows shows the window in ~1 s
# (measured 2026-12-29). The debug exe is console-subsystem, so it gets
# its own visible console window for Rust/panic output.
WIN_EXE="C:\\Users\\$WINUSER\\resume-dev\\resume-studio.exe"
if [ "$EXE_NTFS" != "$EXE" ]; then
  powershell.exe -NoProfile -Command "Start-Process '$WIN_EXE'"
else
  WIN_EXE=$(wslpath -w "$EXE")
  powershell.exe -NoProfile -Command "Start-Process '$WIN_EXE'"
fi
echo "Launched: $WIN_EXE — window should appear on your Windows desktop (F12 = DevTools)."
echo "Stop:   $TASKKILL /IM resume-studio.exe /F"

if [ "$MODE" = "foreground" ]; then
  # Stay attached until the app exits; Ctrl+C here also stops the app.
  trap '"$TASKKILL" /IM resume-studio.exe /F >/dev/null 2>&1 || true' EXIT INT TERM
  echo "Foreground: press Ctrl+C to stop (closing the app window also exits)."
  while powershell.exe -NoProfile -Command "if (Get-Process -Name resume-studio -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }" >/dev/null 2>&1; do
    sleep 2
  done
  trap - EXIT INT TERM
  echo "App exited."
else
  echo "Background mode: app keeps running after this script exits."
fi
