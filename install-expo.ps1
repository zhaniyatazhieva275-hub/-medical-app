$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
Push-Location mobile
try {
    npm install
    if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }
    npx expo install --fix
    if ($LASTEXITCODE -ne 0) { throw 'Expo dependency alignment failed' }
    npm run typecheck
    if ($LASTEXITCODE -ne 0) { throw 'TypeScript check failed' }
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Expo Android bundle export failed' }
    Write-Host 'Expo installation and Android JS bundle export complete.'
} finally { Pop-Location }
