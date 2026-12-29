<#
.SYNOPSIS
  Add Windows Defender exclusions for the local debug loop (one-time,
  requires elevation). A freshly linked unsigned debug exe triggers a
  full Defender first-seen scan on every rebuild, delaying launch by
  ~10-15 s; excluding the dev folders makes local launches near-instant.

  Run from an elevated PowerShell:
    powershell -ExecutionPolicy Bypass -File scripts\defender-exclusion.ps1

  Trade-off: files in these folders are not scanned by Defender.
  Dev folders only - do not put downloads or untrusted files there.
  Remove later with: Remove-MpPreference -ExclusionPath <path>
#>
$ErrorActionPreference = "Continue"

$Paths = @(
    "C:\Users\$env:USERNAME\resume-dev",
    "\\wsl.localhost\Ubuntu-24.04\home\ludov\project-opencode\openResume\src-tauri\target"
)

foreach ($Path in $Paths) {
    Write-Host "Excluding: $Path"
    Add-MpPreference -ExclusionPath $Path
}

Write-Host ""
Write-Host "Current exclusions:"
(Get-MpPreference).ExclusionPath | ForEach-Object { Write-Host "  $_" }
Read-Host "Press Enter to close"
