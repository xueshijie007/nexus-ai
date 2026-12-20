param([ValidateSet('Backend', 'Frontend')][string]$Service = 'Frontend')
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$localDir = Join-Path $projectRoot '.local-tests/brand-ui'
New-Item -ItemType Directory -Force -Path $localDir | Out-Null

if ($Service -eq 'Frontend') {
    $bunCommand = Get-Command bun -ErrorAction SilentlyContinue
    $bunPath = Join-Path $projectRoot '.local-tests/tooling/node_modules/bun/bin/bun.exe'
    if ($bunCommand) { $bunPath = $bunCommand.Source }
    if (!(Test-Path -LiteralPath $bunPath)) { throw 'Install Bun 1.4.4 before starting the frontend.' }
    $env:VITE_REACT_APP_SERVER_URL = 'http://127.0.0.1:3100'
    $env:VITE_NEXUS_BRAND = 'true'
    $env:VITE_NEXUS_HOME = 'brand'
    Set-Location (Join-Path $projectRoot 'web')
    & $bunPath run dev --host 127.0.0.1 --port 5173
    exit $LASTEXITCODE
}

$goCommand = Get-Command go -ErrorAction SilentlyContinue
$goPath = Join-Path $projectRoot '.local-tests/toolchains/go/bin/go.exe'
if ($goCommand) { $goPath = $goCommand.Source }
if (!(Test-Path -LiteralPath $goPath)) { throw 'Install the Go version specified in go.mod before starting the backend.' }
if (!(Test-Path -LiteralPath (Join-Path $projectRoot 'web/dist/index.html'))) { throw 'Run bun run build in web/ first.' }
Set-Location $projectRoot
$env:GOWORK = 'off'
$env:CGO_ENABLED = '0'
$env:GOMODCACHE = Join-Path $projectRoot '.local-tests/gomod'
$binaryPath = Join-Path $localDir 'nexus-api.exe'
& $goPath build -o $binaryPath .
if ($LASTEXITCODE -ne 0) { throw 'Backend build failed.' }

# Run from an isolated directory so godotenv cannot read the repository .env.
# Explicitly clear inherited connections; this launcher always uses local SQLite.
$env:SQL_DSN = ''
$env:LOG_SQL_DSN = ''
$env:REDIS_CONN_STRING = ''
$env:SQLITE_PATH = Join-Path $localDir 'nexus-ui.db'
$env:HOST = '127.0.0.1'
$env:PORT = '3100'
$env:SESSION_COOKIE_SECURE = 'false'
$env:SESSION_COOKIE_TRUSTED_URL = ''
$env:NODE_TYPE = 'master'
$secretPath = Join-Path $localDir 'session-secret'
if (!(Test-Path -LiteralPath $secretPath)) {
    $secretBytes = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($secretBytes)
    $rng.Dispose()
    [System.IO.File]::WriteAllText($secretPath, [Convert]::ToBase64String($secretBytes))
}
$env:SESSION_SECRET = [System.IO.File]::ReadAllText($secretPath)
$env:CRYPTO_SECRET = $env:SESSION_SECRET
Set-Location $localDir
& $binaryPath
exit $LASTEXITCODE
