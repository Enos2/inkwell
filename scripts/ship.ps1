# Project: Inkwell
# Location: scripts/ship.ps1
# Purpose: Checks everything, then commits and pushes only if all checks pass.
# Run from the project folder:  .\scripts\ship.ps1 "what changed"

param([string]$Message = 'chore: update Inkwell')

function Step($folder, $command) {
  Write-Host "`n== $folder : $command" -ForegroundColor Cyan
  Push-Location $folder
  cmd /c $command
  $code = $LASTEXITCODE
  Pop-Location
  if ($code -ne 0) { Write-Host "STOPPED: '$command' failed. Nothing was pushed." -ForegroundColor Red; exit 1 }
}

# Prisma 8 works differently, and "npm audit fix --force" installs it
$wanted = (Get-Content 'backend\package.json' -Raw | ConvertFrom-Json).devDependencies.prisma
if ($wanted -notmatch '^\D*6\.') {
  Write-Host "STOPPED: backend asks for Prisma $wanted. Run in backend: npm install --save-exact --save-dev prisma@6.19.3" -ForegroundColor Red
  exit 1
}

Step 'backend' 'npm exec --no -- prisma generate'
Step 'backend' 'npm run typecheck'
Step 'backend' 'npm test'
Step 'frontend' 'npm run lint'
Step 'frontend' 'npm run build'

git add -A
# Never push secrets or database copies
$unsafe = git diff --cached --name-only | Where-Object { $_ -match '(^|/)\.env($|\.(?!example))|\.dump$' }
if ($unsafe) { git reset -q; Write-Host "STOPPED: these files must not be pushed: $unsafe" -ForegroundColor Red; exit 1 }

git commit -m $Message
git push
