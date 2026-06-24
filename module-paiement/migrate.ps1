# Script PowerShell pour exécuter la migration SQL
# Usage: .\migrate.ps1

$sqlFile = "MIGRATION_URGENTE.sql"
$database = "module_paiement"
$user = "root"

Write-Host "🔄 Exécution de la migration SQL..." -ForegroundColor Yellow

# Lire le contenu du fichier SQL
$sql = Get-Content -Path $sqlFile -Raw

# Exécuter la commande MySQL
$command = "mysql -u $user -p $database"

Write-Host "Entrez le mot de passe MySQL:" -ForegroundColor Cyan
$sql | & mysql -u $user -p $database

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Migration terminée avec succès!" -ForegroundColor Green
} else {
    Write-Host "❌ Erreur lors de la migration" -ForegroundColor Red
}


