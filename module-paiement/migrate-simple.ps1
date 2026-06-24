# Script PowerShell simple pour exécuter la migration
# Usage: .\migrate-simple.ps1

$sql = @"
USE module_paiement;

CREATE TABLE IF NOT EXISTS avoirs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paiement_id INT NOT NULL,
    document_id INT COMMENT 'ID du document associé',
    montant DECIMAL(15, 2) NOT NULL DEFAULT 0.00 COMMENT 'Montant de l''avoir',
    reference VARCHAR(100) COMMENT 'Référence de l''avoir',
    action VARCHAR(50) DEFAULT 'vide' COMMENT 'Action disponible pour cet avoir',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_paiement_id (paiement_id),
    INDEX idx_document_id (document_id),
    FOREIGN KEY (paiement_id) REFERENCES paiements(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE paiements 
ADD COLUMN paiements_non_affectes JSON DEFAULT ('[]') 
COMMENT 'Array de paiements non affectés à un document';

ALTER TABLE lignes_paiement 
ADD COLUMN document_id INT 
COMMENT 'ID du document associé';

ALTER TABLE lignes_paiement 
ADD INDEX idx_document_id (document_id);

ALTER TABLE lignes_paiement 
ADD COLUMN action VARCHAR(50) DEFAULT 'vide' 
COMMENT 'Action disponible pour cette ligne de paiement';
"@

Write-Host "🔄 Exécution de la migration SQL..." -ForegroundColor Yellow
Write-Host "Entrez le mot de passe MySQL:" -ForegroundColor Cyan

$sql | mysql -u root -p module_paiement

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Migration terminée avec succès!" -ForegroundColor Green
} else {
    Write-Host "❌ Erreur lors de la migration" -ForegroundColor Red
}


