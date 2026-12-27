# Project: Inkwell
# Location: scripts/restore.ps1
# Purpose: Loads a backup into an EMPTY database, to prove the backup works or
# to recover. It only uses the address you give it, never backend\.env.
# Usage:  .\scripts\restore.ps1 backups\inkwell-....dump "postgresql://..."

param(
  [Parameter(Mandatory)][string]$File,
  [Parameter(Mandatory)][string]$TargetUrl
)

if (-not (Test-Path $File)) { throw "No such backup: $File" }

$ssl = [regex]::Match($TargetUrl, 'sslmode=[a-z-]+').Value
$url = ($TargetUrl -split '\?')[0]
if ($ssl) { $url = "$url`?$ssl" }
$target = ([uri]$url).Host + ([uri]$url).AbsolutePath

Write-Host "This will load $File into $target"
if ((Read-Host "Type $target to continue") -ne $target) { throw 'Cancelled. Nothing was changed.' }

# One transaction: if anything fails, the database is left as it was
pg_restore --no-owner --single-transaction --exit-on-error --dbname=$url $File
if ($LASTEXITCODE -ne 0) { throw 'The restore failed. The database was not changed.' }
Write-Host 'Restore finished.'
