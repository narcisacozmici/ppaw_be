# Script PowerShell pentru crearea bazei de date PostgreSQL
# Folosește portul 5432 (sau portul specificat în .env)

$DB_HOST = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
$DB_PORT = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }
$DB_NAME = if ($env:DB_NAME) { $env:DB_NAME } else { "ppaw_db" }
$DB_USER = if ($env:DB_USER) { $env:DB_USER } else { "postgres" }

Write-Host "🔧 Creând baza de date '$DB_NAME' pe portul $DB_PORT..." -ForegroundColor Cyan

# Creează baza de date (conectându-se la baza de date default 'postgres')
$createDbQuery = "CREATE DATABASE $DB_NAME;"
$createResult = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c $createDbQuery 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Baza de date '$DB_NAME' a fost creată cu succes!" -ForegroundColor Green
} else {
    if ($createResult -match "already exists") {
        Write-Host "⚠️  Baza de date '$DB_NAME' există deja." -ForegroundColor Yellow
    } else {
        Write-Host "⚠️  Eroare la crearea bazei de date: $createResult" -ForegroundColor Yellow
    }
}

Write-Host "📝 Rulează migrațiile..." -ForegroundColor Cyan
$migrationResult = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f src/database/init.sql

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Migrațiile au fost rulate cu succes!" -ForegroundColor Green
} else {
    Write-Host "❌ Eroare la rularea migrațiilor: $migrationResult" -ForegroundColor Red
    exit 1
}
