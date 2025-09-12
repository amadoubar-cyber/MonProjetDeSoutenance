@echo off
echo 🚀 Déploiement pour accès mobile
echo.

echo 📦 Installation des dépendances...
cd server
call npm install
cd ..\client
call npm install
cd ..

echo.
echo 🔧 Démarrage du serveur backend...
start "Backend Server" cmd /k "cd server && node working-auth.js"

echo.
echo ⏳ Attente du démarrage du serveur...
timeout /t 5 /nobreak >nul

echo.
echo 📱 Démarrage du client React pour mobile...
set HOST=192.168.1.160
set PORT=3000
set REACT_APP_API_URL=http://192.168.1.160:5000/api
set BROWSER=none

cd client
start "React Mobile" cmd /k "npm start"
cd ..

echo.
echo ✅ Application déployée pour mobile !
echo.
echo 📱 Accès depuis votre téléphone : http://192.168.1.160:3000
echo 🔑 Compte de test : test@example.com / password123
echo.
echo ⚠️  Assurez-vous que votre téléphone est sur le même réseau WiFi !
echo.
pause
