# Script PowerShell pentru rularea unei migrații specifice
# Utilizare: .\scripts\run-migration.ps1 -MigrationNumber 002

param(
    [Parameter(Mandatory=$true)]
    [string]$MigrationNumber,

    [string]$DB_HOST = $env:DB_HOST,
    [string]$DB_PORT = $env:DB_PORT,
    [string]$DB_NAME = $env:DB_NAME,
    [string]$DB_USER = $env:DB_USER
)

# Setează valorile default dacă nu sunt în .env
if (-not $DB_HOST) { $DB_HOST = "localhost" }
if (-not $DB_PORT) { $DB_PORT = "8338" }
if (-not $DB_NAME) { $DB_NAME = "narcisa_ioana_db" }
if (-not $DB_USER) { $DB_USER = "postgres" }

# Construiește numele fișierului de migrație
$migrationFile = "src/database/migrations/${MigrationNumber}_*.sql"

# Verifică dacă există fișierul de migrație
$migrationFiles = Get-ChildItem -Path $migrationFile -ErrorAction SilentlyContinue

if ($migrationFiles.Count -eq 0) {
    Write-Host "❌ Nu s-a găsit nicio migrație cu numărul '$MigrationNumber'" -ForegroundColor Red
    Write-Host "📁 Migrații disponibile:" -ForegroundColor Yellow
    Get-ChildItem -Path "src/database/migrations/*.sql" | ForEach-Object {
        $name = $_.Name
        if ($name -match '^(\d+)_') {
            Write-Host "   - $($matches[1])" -ForegroundColor Cyan
        }
    }
    exit 1
}

if ($migrationFiles.Count -gt 1) {
    Write-Host "⚠️  S-au găsit mai multe migrații care încep cu '$MigrationNumber':" -ForegroundColor Yellow
    $migrationFiles | ForEach-Object { Write-Host "   - $($_.Name)" -ForegroundColor Cyan }
    exit 1
}

$migrationPath = $migrationFiles[0].FullName
$migrationName = $migrationFiles[0].Name

Write-Host "🔧 Rulând migrația: $migrationName" -ForegroundColor Cyan
Write-Host "📊 Baza de date: $DB_NAME pe $DB_HOST:$DB_PORT" -ForegroundColor Cyan

# Rulează migrația
$result = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $migrationPath 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Migrația '$migrationName' a fost rulată cu succes!" -ForegroundColor Green
} else {
    Write-Host "❌ Eroare la rularea migrației '$migrationName':" -ForegroundColor Red
    Write-Host $result -ForegroundColor Red
    exit 1
}
