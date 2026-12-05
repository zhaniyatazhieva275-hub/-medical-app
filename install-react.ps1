# Run in the existing medical-app repository. Keep .env and the database.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw 'Install Node.js 22 LTS and reopen PowerShell first.'
}
Push-Location frontend
try {
    npm.cmd install --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw 'npm install failed. Check your internet connection.' }
    npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw 'React build failed. Read the TypeScript/Vite error above.' }
    Remove-Item src/app.ts, src/index.html -Force -ErrorAction SilentlyContinue
} finally {
    Pop-Location
}
Write-Host 'React build successful. Start the Python server with start.py.'
