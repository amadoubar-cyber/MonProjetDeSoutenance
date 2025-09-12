@echo off
echo 📱 Démarrage du client React pour accès mobile
echo.
echo 🌐 L'application sera accessible depuis votre téléphone à :
echo    http://192.168.1.160:3000
echo.
cd client
set HOST=192.168.1.160
set PORT=3000
npm start
