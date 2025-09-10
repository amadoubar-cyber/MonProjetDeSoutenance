y# Script d'installation pour Windows PowerShell
Write-Host "🚀 Installation du projet de gestion des déchets" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green

# Vérifier si Node.js est installé
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js est installé (version: $nodeVersion)" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js n'est pas installé. Veuillez installer Node.js 16+ avant de continuer." -ForegroundColor Red
    exit 1
}

# Vérifier si npm est installé
try {
    $npmVersion = npm --version
    Write-Host "✅ npm est installé (version: $npmVersion)" -ForegroundColor Green
} catch {
    Write-Host "❌ npm n'est pas installé. Veuillez installer npm avant de continuer." -ForegroundColor Red
    exit 1
}

# Installer les dépendances du projet principal
Write-Host "📦 Installation des dépendances principales..." -ForegroundColor Yellow
npm install

# Installer les dépendances du serveur
Write-Host "📦 Installation des dépendances du serveur..." -ForegroundColor Yellow
Set-Location server
npm install
Set-Location ..

# Installer les dépendances du client
Write-Host "📦 Installation des dépendances du client..." -ForegroundColor Yellow
Set-Location client
npm install
Set-Location ..

Write-Host ""
Write-Host "✅ Installation terminée !" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Prochaines étapes :" -ForegroundColor Cyan
Write-Host "1. Copiez le fichier server/env.example vers server/.env" -ForegroundColor White
Write-Host "2. Configurez les variables d'environnement dans server/.env" -ForegroundColor White
Write-Host "3. Démarrez MongoDB sur votre système" -ForegroundColor White
Write-Host "4. Lancez le projet avec : npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "🌐 Le projet sera accessible sur :" -ForegroundColor Cyan
Write-Host "   - Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "   - Backend: http://localhost:5000" -ForegroundColor White
Write-Host ""
Write-Host "📚 Consultez le README.md pour plus d'informations" -ForegroundColor Cyan










