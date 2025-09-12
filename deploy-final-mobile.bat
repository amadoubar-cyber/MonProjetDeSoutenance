@echo off
echo 🚀 DÉPLOIEMENT FINAL POUR MOBILE
echo.

echo 🔧 Arrêt de tous les processus Node.js...
taskkill /f /im node.exe 2>nul

echo.
echo 📦 Configuration de l'environnement...
echo REACT_APP_API_URL=http://192.168.1.160:5000/api > client\.env
echo HOST=0.0.0.0 >> client\.env
echo PORT=3000 >> client\.env
echo BROWSER=none >> client\.env

echo.
echo 🖥️  Démarrage du serveur backend...
start "Backend Server" cmd /k "cd server && node working-auth.js"

echo ⏳ Attente du serveur backend...
timeout /t 5 /nobreak >nul

echo.
echo 📱 Démarrage de React avec configuration mobile...
cd client
set HOST=0.0.0.0
set PORT=3000
set BROWSER=none
set REACT_APP_API_URL=http://192.168.1.160:5000/api

echo.
echo ✅ CONFIGURATION COMPLÈTE !
echo.
echo 🌐 Accès depuis votre téléphone : http://192.168.1.160:3000
echo 🔑 Compte de test : test@example.com / password123
echo.
echo 📋 Vérifiez que :
echo    - Votre téléphone est sur le même WiFi
echo    - L'application se charge sur http://192.168.1.160:3000
echo.

npm start
