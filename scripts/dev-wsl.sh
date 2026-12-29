#!/usr/bin/env bash
# CV Studio — fast local DEBUG loop from WSL (OpenDM pattern, agent.md §9.2).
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
# Stop:  /mnt/c/Windows/System32/taskkill.exe /IM cv-studio.exe /F
set -euo pipefail

cd "$(dirname "$0")/.."

TARGET="x86_64-pc-windows-gnu"
EXE="src-tauri/target/$TARGET/debug/cv-studio.exe"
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
  "$TASKKILL" /IM cv-studio.exe /F >/dev/null 2>&1 || true
fi
cargo build --manifest-path src-tauri/Cargo.toml --bin cv-studio --target "$TARGET"

if [ "$MODE" = "none" ]; then
  echo "Built: $EXE (not launched)"
  exit 0
fi

echo "== 3/3 launch debug exe =="
if [ "$MODE" = "foreground" ]; then
  echo "Launching in foreground (this terminal is the debug console; Ctrl+C stops): $EXE"
  exec "./$EXE"
fi

nohup "./$EXE" >/tmp/cv-studio-dev.log 2>&1 &
echo "Launched (PID $!) — window should appear on your Windows desktop."
echo "Output: /tmp/cv-studio-dev.log   Debug console in app: F12"
echo "Stop:   $TASKKILL /IM cv-studio.exe /F"
echo "Note: detached launches can die with the parent shell (observed with OpenDM too); prefer the default foreground mode from your own terminal."
