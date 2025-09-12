@echo off
echo 🚀 Démarrage rapide pour mobile
echo.

echo 🔧 Arrêt des processus existants...
taskkill /f /im node.exe 2>nul

echo.
echo 📦 Démarrage du serveur backend...
start "Backend" cmd /k "cd server && node working-auth.js"

echo ⏳ Attente du serveur...
timeout /t 3 /nobreak >nul

echo.
echo 📱 Démarrage React avec accès réseau...
cd client
set HOST=0.0.0.0
set PORT=3000
set BROWSER=none
npm start
