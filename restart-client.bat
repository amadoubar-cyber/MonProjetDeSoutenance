@echo off
echo 🔄 Redémarrage du client React avec la configuration proxy...
echo.

echo 📁 Changement vers le dossier client...
cd client

echo 🛑 Arrêt du serveur React (si actif)...
taskkill /F /IM node.exe 2>nul

echo ⏳ Attente de 2 secondes...
timeout /t 2 /nobreak >nul

echo 🚀 Démarrage du serveur React...
npm start

pause
