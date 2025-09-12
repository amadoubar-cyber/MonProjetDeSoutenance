#!/bin/bash

echo "🚀 Installation du projet de gestion des déchets"
echo "================================================"

# Vérifier si Node.js est installé
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé. Veuillez installer Node.js 16+ avant de continuer."
    exit 1
fi

# Vérifier si npm est installé
if ! command -v npm &> /dev/null; then
    echo "❌ npm n'est pas installé. Veuillez installer npm avant de continuer."
    exit 1
fi

echo "✅ Node.js et npm sont installés"

# Installer les dépendances du projet principal
echo "📦 Installation des dépendances principales..."
npm install

# Installer les dépendances du serveur
echo "📦 Installation des dépendances du serveur..."
cd server
npm install
cd ..

# Installer les dépendances du client
echo "📦 Installation des dépendances du client..."
cd client
npm install
cd ..

echo ""
echo "✅ Installation terminée !"
echo ""
echo "📋 Prochaines étapes :"
echo "1. Copiez le fichier server/env.example vers server/.env"
echo "2. Configurez les variables d'environnement dans server/.env"
echo "3. Démarrez MongoDB sur votre système"
echo "4. Lancez le projet avec : npm run dev"
echo ""
echo "🌐 Le projet sera accessible sur :"
echo "   - Frontend: http://localhost:3000"
echo "   - Backend: http://localhost:5000"
echo ""
echo "📚 Consultez le README.md pour plus d'informations"














