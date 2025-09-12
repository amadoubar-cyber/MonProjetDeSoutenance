# Script PowerShell pour démarrer React avec accès mobile
Write-Host "📱 Démarrage du client React pour accès mobile" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 L'application sera accessible depuis votre téléphone à :" -ForegroundColor Yellow
Write-Host "   http://192.168.1.160:3000" -ForegroundColor Cyan
Write-Host ""

# Aller dans le dossier client
Set-Location -Path "client"

# Configurer les variables d'environnement
$env:HOST = "192.168.1.160"
$env:PORT = "3000"
$env:REACT_APP_API_URL = "http://192.168.1.160:5000/api"

# Démarrer React
npm start
