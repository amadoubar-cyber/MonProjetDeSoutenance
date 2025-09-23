Write-Host "🔄 Redémarrage du client React avec la configuration proxy..." -ForegroundColor Cyan
Write-Host ""

Write-Host "📁 Changement vers le dossier client..." -ForegroundColor Yellow
Set-Location -Path "client"

Write-Host "🛑 Arrêt du serveur React (si actif)..." -ForegroundColor Red
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -like "*react*" -or $_.ProcessName -eq "node" } | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host "⏳ Attente de 3 secondes..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

Write-Host "🚀 Démarrage du serveur React..." -ForegroundColor Green
npm start
