# Project: Inkwell
# Location: scripts/backup.ps1
# Purpose: Saves a copy of a database into the backups folder. Needs pg_dump
# (installed with PostgreSQL). Run from the project folder.
# For the LIVE database, set $env:DATABASE_URL first. Otherwise the one in
# backend\.env is used.

$url = $env:DATABASE_URL
if (-not $url) {
  $line = Get-Content 'backend\.env' | Where-Object { $_ -match '^\s*DATABASE_URL\s*=' } | Select-Object -First 1
  if (-not $line) { throw 'DATABASE_URL was not found in backend\.env' }
  $url = ($line -split '=', 2)[1].Trim().Trim('"').Trim("'")
}

# pg_dump does not understand Prisma's extra settings, so keep only sslmode
$ssl = [regex]::Match($url, 'sslmode=[a-z-]+').Value
$url = ($url -split '\?')[0]
if ($ssl) { $url = "$url`?$ssl" }

# Show which server is being copied, without showing the password
Write-Host "Backing up the database at $(([uri]$url).Host)"

New-Item -ItemType Directory -Force -Path 'backups' | Out-Null
# Backups hold people's data, so Git must never pick them up
Set-Content 'backups\.gitignore' '*'

$file = "backups\inkwell-$(Get-Date -Format 'yyyy-MM-dd-HHmm').dump"
pg_dump --format=custom --file=$file $url
if ($LASTEXITCODE -ne 0) { throw 'The backup failed.' }
Write-Host "Backup saved to $file"
