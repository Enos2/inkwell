# Project: Inkwell
# Location: scripts/preflight.ps1
# Purpose: Looks for common launch mistakes. It changes nothing and never prints
# secret values. Run from the project folder.

$problems = @()

$site = Get-Content 'frontend\src\lib\site.ts' -Raw
if ($site -match 'support@example\.com') { $problems += 'frontend\src\lib\site.ts still has the example support email.' }

if (git status --porcelain) { $problems += 'There are changes that are not committed.' }
git fetch -q
if ((git rev-list --count '@{u}..HEAD') -gt 0) { $problems += 'There are commits that are not pushed.' }

$tracked = git ls-files | Where-Object { $_ -match '(^|/)\.env($|\.(?!example))|\.dump$' }
if ($tracked) { $problems += "Secret or backup files are in Git: $tracked" }

if (Test-Path 'backend\.env') {
  $settings = Get-Content 'backend\.env'
  foreach ($name in 'DATABASE_URL', 'JWT_SECRET', 'FRONTEND_URL', 'SUPER_ADMIN_EMAIL',
    'PAYSTACK_SECRET_KEY', 'RESEND_API_KEY', 'MAIL_FROM', 'CLOUDINARY_CLOUD_NAME') {
    if (-not ($settings -match "^\s*$name\s*=\s*[^\s`"']|^\s*$name\s*=\s*[`"'][^`"']")) {
      $problems += "backend\.env has no value for $name (the live host needs it too)."
    }
  }
} else {
  $problems += 'backend\.env was not found, so settings were not checked.'
}

if ($problems) {
  $problems | ForEach-Object { Write-Host "FIX   $_" -ForegroundColor Yellow }
  exit 1
}
Write-Host 'Preflight passed.' -ForegroundColor Green
