@echo off
echo 📱 Démarrage React pour accès mobile
echo.

cd client

echo 🔧 Configuration des variables d'environnement...
set HOST=0.0.0.0
set PORT=3000
set REACT_APP_API_URL=http://192.168.1.160:5000/api
set BROWSER=none
set DANGEROUSLY_DISABLE_HOST_CHECK=true

echo.
echo 🌐 L'application sera accessible à :
echo    http://192.168.1.160:3000
echo    http://localhost:3000
echo.
echo 🔑 Compte de test : test@example.com / password123
echo.

npm start
