# Site Web de Gestion des Déchets

## Description
Plateforme numérique interactive pour la gestion et la sensibilisation autour des déchets, destinée aux communes et sociétés de collecte. Cette application permet aux citoyens de signaler des problèmes de déchets, de consulter le planning de collecte et d'accéder à des informations de sensibilisation, tandis que les administrateurs peuvent gérer efficacement les signalements et optimiser les collectes.

## 🚀 Fonctionnalités

### 👥 Côté Citoyens
- **Création de compte utilisateur** avec authentification sécurisée
- **Signalement de problèmes** avec photos et géolocalisation précise
- **Carte interactive** des zones de collecte et centres de recyclage
- **Calendrier de collecte** avec notifications
- **Articles de sensibilisation** sur le tri et l'environnement
- **Suivi des signalements** en temps réel

### 🏛️ Côté Administrateurs
- **Tableau de bord** avec statistiques complètes
- **Gestion des signalements** avec assignation et suivi
- **Gestion des zones de collecte** et planning optimisé
- **Suivi des camions** et statistiques de collecte
- **Publication d'articles** de sensibilisation
- **Gestion des utilisateurs** et rôles

### 🚛 Côté Collecteurs
- **Planning de collecte** personnalisé
- **Suivi des zones assignées**
- **Mise à jour du statut** des collectes
- **Rapports de collecte** avec données

## 🛠️ Technologies

### Frontend
- **React.js 18** - Interface utilisateur moderne
- **Tailwind CSS** - Design responsive et personnalisable
- **React Router** - Navigation côté client
- **React Query** - Gestion des données et cache
- **React Hook Form** - Gestion des formulaires
- **Leaflet** - Cartes interactives
- **Lucide React** - Icônes modernes

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **MongoDB** - Base de données NoSQL
- **Mongoose** - ODM pour MongoDB
- **JWT** - Authentification sécurisée
- **Multer** - Upload de fichiers
- **Bcrypt** - Hachage des mots de passe

### Sécurité
- **Helmet** - Sécurisation des headers HTTP
- **Rate Limiting** - Protection contre les attaques
- **Validation** - Validation des données d'entrée
- **CORS** - Configuration des origines croisées

## 📦 Installation

### Prérequis
- Node.js 16+ 
- npm ou yarn
- MongoDB 4.4+

### Installation automatique

**Windows (PowerShell) :**
```powershell
.\install.ps1
```

**Linux/Mac :**
```bash
chmod +x install.sh
./install.sh
```

### Installation manuelle

1. **Cloner le projet**
   ```bash
   git clone <repository-url>
   cd Mon_Projet_de_soutenance
   ```

2. **Installer les dépendances**
   ```bash
   # Dépendances principales
   npm install
   
   # Dépendances du serveur
   cd server
   npm install
   cd ..
   
   # Dépendances du client
   cd client
   npm install
   cd ..
   ```

3. **Configuration des variables d'environnement**

   **Serveur :**
   ```bash
   cp server/env.example server/.env
   ```
   
   Éditer `server/.env` :
   ```env
   MONGODB_URI=mongodb://localhost:27017/gestion-dechets
   JWT_SECRET=votre_secret_jwt_tres_securise
   JWT_EXPIRE=7d
   PORT=5000
   NODE_ENV=development
   ```

   **Client :**
   ```bash
   cp client/env.example client/.env
   ```
   
   Éditer `client/.env` :
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_GOOGLE_MAPS_API_KEY=votre_cle_api_google_maps
   ```

4. **Démarrer MongoDB**
   ```bash
   # Windows
   net start MongoDB
   
   # Linux/Mac
   sudo systemctl start mongod
   ```

5. **Démarrer l'application**
   ```bash
   npm run dev
   ```

## 🌐 Accès à l'application

- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:5000
- **Documentation API** : http://localhost:5000/api/test

## 📁 Structure du Projet

```
├── client/                    # Frontend React
│   ├── public/               # Fichiers publics
│   ├── src/
│   │   ├── components/       # Composants réutilisables
│   │   ├── contexts/         # Contextes React
│   │   ├── pages/           # Pages de l'application
│   │   ├── services/        # Services API
│   │   └── index.js         # Point d'entrée
│   ├── package.json
│   └── tailwind.config.js
├── server/                   # Backend Node.js
│   ├── models/              # Modèles MongoDB
│   ├── routes/              # Routes API
│   ├── middleware/          # Middlewares
│   ├── uploads/             # Fichiers uploadés
│   ├── index.js             # Point d'entrée
│   └── package.json
├── package.json             # Scripts principaux
├── install.sh              # Script d'installation Linux/Mac
├── install.ps1             # Script d'installation Windows
└── README.md
```

## 🔧 Scripts disponibles

```bash
# Développement (frontend + backend)
npm run dev

# Serveur uniquement
npm run server

# Client uniquement
npm run client

# Build de production
npm run build

# Installation de toutes les dépendances
npm run install-all
```

## 🗄️ Base de données

### Collections MongoDB

- **users** - Utilisateurs (citoyens, admins, collecteurs)
- **reports** - Signalements de déchets
- **collectionzones** - Zones de collecte
- **collectionschedules** - Planning de collecte
- **articles** - Articles de sensibilisation

### Index géographiques

La base de données utilise des index géographiques 2dsphere pour optimiser les requêtes de localisation.

## 🔐 Authentification

- **JWT** pour l'authentification
- **Bcrypt** pour le hachage des mots de passe
- **Rôles** : citizen, admin, collector
- **Protection des routes** avec middleware

## 📱 Fonctionnalités mobiles

- **Design responsive** avec Tailwind CSS
- **PWA ready** (Progressive Web App)
- **Géolocalisation** pour les signalements
- **Upload d'images** optimisé mobile

## 🚀 Déploiement

### Production

1. **Build du client**
   ```bash
   cd client
   npm run build
   ```

2. **Variables d'environnement de production**
   ```env
   NODE_ENV=production
   MONGODB_URI=mongodb://production-server:27017/gestion-dechets
   JWT_SECRET=secret_production_tres_securise
   ```

3. **Démarrage du serveur**
   ```bash
   cd server
   npm start
   ```

### Docker (optionnel)

```dockerfile
# Dockerfile pour le serveur
FROM node:16-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm install
COPY server/ .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit les changements (`git commit -am 'Ajout nouvelle fonctionnalité'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Créer une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🆘 Support

Pour toute question ou problème :

1. Consultez la documentation
2. Vérifiez les issues existantes
3. Créez une nouvelle issue avec :
   - Description du problème
   - Étapes pour reproduire
   - Logs d'erreur
   - Configuration système

## 🎯 Roadmap

- [ ] Notifications push
- [ ] Application mobile native
- [ ] Intégration IoT (capteurs)
- [ ] Analytics avancées
- [ ] API publique
- [ ] Multi-tenant
- [ ] Intégration paiement
