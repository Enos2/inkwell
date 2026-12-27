# Project: Inkwell
# Location: scripts/smoke.ps1
# Purpose: After a deploy, checks that the live website and API answer.
# Usage:  .\scripts\smoke.ps1 https://your-site https://your-api/api

param(
  [Parameter(Mandatory)][string]$Site,
  [Parameter(Mandatory)][string]$Api
)

$Site = $Site.TrimEnd('/')
$Api = $Api.TrimEnd('/')
$addresses = @(
  "$Api/health/ready", "$Api/stories?limit=1", "$Site/", "$Site/stories",
  "$Site/terms", "$Site/privacy", "$Site/sitemap.xml"
)

$failed = 0
foreach ($address in $addresses) {
  try {
    # A sleeping server can take a while to wake
    $reply = Invoke-WebRequest -Uri $address -UseBasicParsing -TimeoutSec 90
    Write-Host "OK    $($reply.StatusCode)  $address" -ForegroundColor Green
  } catch {
    Write-Host "FAIL  $address  $($_.Exception.Message)" -ForegroundColor Red
    $failed++
  }
}

if ($failed) { Write-Host "$failed check(s) failed."; exit 1 }
Write-Host 'All checks passed.'
