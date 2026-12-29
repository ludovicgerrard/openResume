<#
.SYNOPSIS
  Run CV Studio on Windows in DEBUG mode for testing/debugging only.
  This is NOT for production: it uses `pnpm tauri dev` (debug profile),
  keeps this PowerShell console open so Rust/cargo output and panics stay
  visible, and the app opens its WebView DevTools console automatically
  (debug builds only, see src-tauri/src/lib.rs).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\dev-windows.ps1

.PARAMETER SkipInstall
  Skip `pnpm install` (use when dependencies are already installed).

.NOTES
  Prerequisites: Node.js 20+ (with Corepack), Rust stable (MSVC toolchain).
  Docs: https://tauri.app/start/prerequisites/#windows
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

Write-Host "== CV Studio - Windows DEBUG dev runner (not production) ==" -ForegroundColor Cyan
Write-Host "Repo: $RepoRoot"
Write-Host ""

# --- Prerequisites -------------------------------------------------------
Require-Command -Name "node" -Hint "Install Node.js LTS from https://nodejs.org/ then reopen PowerShell."
Require-Command -Name "cargo" -Hint "Install Rust from https://rustup.rs/ (MSVC toolchain), then reopen PowerShell."

node --version
cargo --version

# Pinned pnpm via Corepack (package.json: packageManager). Enable the shim
# for this machine if pnpm is not already available.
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

# --- Run Tauri in debug mode ---------------------------------------------
Write-Host ""
Write-Host "Starting Tauri DEBUG build (`pnpm tauri dev`)..." -ForegroundColor Green
Write-Host "- Rust output/panics appear in this console (debug console)."
Write-Host "- WebView DevTools console opens automatically (debug builds only)."
Write-Host "- Press Ctrl+C here or close the app window to stop."
Write-Host ""

# DevTools hint at runtime: in the app window use F12 / Ctrl+Shift+I as well.
$env:TAURI_ENV_DEBUG = "1"
pnpm tauri dev
$ExitCode = $LASTEXITCODE

Write-Host ""
if ($ExitCode -eq 0) {
    Write-Host "CV Studio dev session ended normally." -ForegroundColor Green
} else {
    Write-Host "CV Studio dev session ended with exit code $ExitCode." -ForegroundColor Yellow
    Write-Host "Scroll up in this console for the Rust/cargo error."
}
Read-Host "Press Enter to close this debug console"
exit $ExitCode
