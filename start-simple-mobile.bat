@echo off
echo 🚀 Démarrage simple pour mobile
echo.

echo 🔧 Arrêt de tous les processus Node.js...
taskkill /f /im node.exe 2>nul

echo.
echo 📦 Démarrage du serveur backend...
start "Backend" cmd /k "cd server && node working-auth.js"

echo ⏳ Attente du serveur...
timeout /t 5 /nobreak >nul

echo.
echo 📱 Démarrage React avec accès réseau local...
cd client
set HOST=0.0.0.0
set PORT=3000
set BROWSER=none
set DANGEROUSLY_DISABLE_HOST_CHECK=true
set WDS_SOCKET_HOST=0.0.0.0
set WDS_SOCKET_PORT=3000

echo.
echo 🌐 L'application sera accessible à :
echo    http://192.168.1.160:3000
echo    http://localhost:3000
echo.
echo 🔑 Compte de test : test@example.com / password123
echo.

npm start
