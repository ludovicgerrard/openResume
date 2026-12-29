<#
.SYNOPSIS
  Run Resume Studio on Windows in DEBUG mode for testing/debugging only.
  This is NOT for production: direct Rust debug exe (OpenDM pattern) -
  no browser, no Vite dev server, no `tauri dev`. The frontend is built
  into dist/ and embedded in the exe; the debug exe is a console-subsystem
  binary, so this PowerShell window is the debug console, and WebView
  DevTools are available in the app with F12 (debug builds only).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\dev-windows.ps1

.PARAMETER SkipInstall
  Skip `pnpm install` (use when dependencies are already installed).

.NOTES
  Prerequisites: Node.js 20+ (with Corepack), Rust stable (MSVC toolchain).
  Docs: https://tauri.app/start/prerequisites/#windows
  Re-run this script after code changes (incremental rebuild, seconds).
  Close the app window or press Ctrl+C here to stop. This window stays
  open after exit so build errors remain readable.
#>
[CmdletBinding()]
param(
    [switch]$SkipInstall
)

$ErrorActionPreference = "Stop"

# Always run from the repository root (parent of scripts\).
$RepoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepoRoot

function Require-Command {
    param(
        [Parameter(Mandatory = $true)][string]$Name,
        [Parameter(Mandatory = $true)][string]$Hint
    )
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        Write-Host ""
        Write-Host "ERROR: '$Name' was not found on PATH." -ForegroundColor Red
        Write-Host $Hint
        Read-Host "Press Enter to close"
        exit 1
    }
}

Write-Host "== Resume Studio - Windows DEBUG direct-exe runner (not production) ==" -ForegroundColor Cyan
Write-Host "Repo: $RepoRoot"
Write-Host ""

# --- Prerequisites -------------------------------------------------------
Require-Command -Name "node" -Hint "Install Node.js LTS from https://nodejs.org/ then reopen PowerShell."
Require-Command -Name "cargo" -Hint "Install Rust from https://rustup.rs/ (MSVC toolchain), then reopen PowerShell."

node --version
cargo --version

# Pinned pnpm via Corepack (package.json: packageManager).
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "pnpm not found - enabling Corepack pnpm..."
    corepack enable
    corepack prepare pnpm@12.31.0 --activate
}
Require-Command -Name "pnpm" -Hint "Run: corepack enable; corepack prepare pnpm@12.31.0 --activate"
pnpm --version

# --- Dependencies --------------------------------------------------------
if (-not $SkipInstall) {
    Write-Host ""
    Write-Host "Installing frontend dependencies (pnpm install --frozen-lockfile)..."
    pnpm install --frozen-lockfile
    if ($LASTEXITCODE -ne 0) { throw "pnpm install failed with exit code $LASTEXITCODE" }
}

# --- Build frontend (embedded into the exe at compile time) --------------
Write-Host ""
Write-Host "Building frontend into dist/ (embedded)..."
pnpm build
if ($LASTEXITCODE -ne 0) { throw "pnpm build failed with exit code $LASTEXITCODE" }

# --- Stop any running instance (Windows locks the exe) -------------------
Stop-Process -Name "resume-studio" -Force -ErrorAction SilentlyContinue

# --- Incremental debug build (no --release) -------------------------------
Write-Host ""
Write-Host "Building Rust debug exe (cargo build)..."
cargo build --manifest-path src-tauri\Cargo.toml --bin resume-studio
if ($LASTEXITCODE -ne 0) { throw "cargo build failed with exit code $LASTEXITCODE" }

# --- Launch the debug exe in this console ---------------------------------
Write-Host ""
Write-Host "Launching debug exe (this console is the debug console; F12 in app = DevTools)..." -ForegroundColor Green
Write-Host "Press Ctrl+C here or close the app window to stop."
Write-Host ""

& ".\src-tauri\target\debug\resume-studio.exe"
$ExitCode = $LASTEXITCODE

Write-Host ""
if ($ExitCode -eq 0) {
    Write-Host "Resume Studio debug session ended normally." -ForegroundColor Green
} else {
    Write-Host "Resume Studio debug session ended with exit code $ExitCode." -ForegroundColor Yellow
    Write-Host "Scroll up in this console for the Rust error."
}
Read-Host "Press Enter to close this debug console"
exit $ExitCode
