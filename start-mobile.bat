@echo off
echo 📱 Démarrage pour accès mobile
echo.
echo 🔧 Configuration des variables d'environnement...
set HOST=192.168.1.160
set PORT=3000
set REACT_APP_API_URL=http://192.168.1.160:5000/api
set BROWSER=none

echo.
echo 🌐 L'application sera accessible à :
echo    http://192.168.1.160:3000
echo.
echo 🔑 Compte de test : test@example.com / password123
echo.

cd client
npm start
