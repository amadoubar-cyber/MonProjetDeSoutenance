@echo off
echo 📱 Test simple pour mobile
echo.

echo 🔧 Arrêt des processus...
taskkill /f /im node.exe 2>nul

echo.
echo 📦 Démarrage serveur backend...
start "Backend" cmd /k "cd server && node working-auth.js"

echo ⏳ Attente...
timeout /t 3 /nobreak >nul

echo.
echo 🌐 Démarrage React...
cd client
npm start
