@echo off
echo 🚀 Déploiement de l'application de gestion des déchets
echo.

echo 📦 Installation des dépendances...
cd server
call npm install
cd ..\client
call npm install
cd ..

echo.
echo 🔧 Démarrage des serveurs...
echo.

echo 🖥️  Serveur Backend (port 5000)...
start "Backend Server" cmd /k "cd server && node working-auth.js"

echo.
echo 🌐 Application React (port 3000)...
start "React App" cmd /k "cd client && npm start"

echo.
echo ✅ Application déployée !
echo.
echo 📱 Accès depuis votre téléphone : http://192.168.1.160:3000
echo 🔑 Compte de test : test@example.com / password123
echo.
pause









