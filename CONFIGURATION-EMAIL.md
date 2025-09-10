# 📧 Configuration de l'Envoi d'Email

## 🎯 Problème Actuel

L'erreur "Erreur lors de l'envoi de l'email" apparaît car le service d'email n'est pas encore configuré.

## ✅ Solution Implémentée

J'ai créé un service d'email complet avec Nodemailer qui peut fonctionner avec Gmail ou d'autres fournisseurs.

## 🔧 Configuration Rapide

### Option 1: Configuration Gmail (Recommandée)

1. **Activez l'authentification à 2 facteurs** sur votre compte Gmail
2. **Générez un mot de passe d'application** :
   - Allez dans Paramètres Google > Sécurité
   - Activez la validation en 2 étapes
   - Générez un mot de passe d'application pour "Mail"

3. **Configurez les variables d'environnement** :
   ```bash
   # Copiez le fichier d'exemple
   copy server\env.example server\.env
   ```

4. **Éditez le fichier `.env`** :
   ```env
   EMAIL_USER=votre-email@gmail.com
   EMAIL_PASS=votre-mot-de-passe-app
   CLIENT_URL=http://localhost:3000
   ```

### Option 2: Mode Développement (Sans Email)

Si vous ne voulez pas configurer l'email maintenant, le système fonctionne quand même :
- Les tokens de réinitialisation s'affichent dans la console du serveur
- Vous pouvez copier-coller le lien pour tester

## 🚀 Test de la Configuration

### 1. Tester le Service Email
```bash
cd server
node test-email.js
```

### 2. Tester la Fonctionnalité Complète
1. Démarrer le serveur : `npm start`
2. Démarrer le client : `cd ../client && npm start`
3. Aller sur `http://localhost:3000/login`
4. Cliquer sur "Mot de passe oublié ?"
5. Saisir un email
6. Vérifier la console du serveur pour le lien

## 📋 Fournisseurs d'Email Supportés

### Gmail (Recommandé)
```env
EMAIL_USER=votre-email@gmail.com
EMAIL_PASS=mot-de-passe-app
```

### Outlook/Hotmail
```env
EMAIL_USER=votre-email@outlook.com
EMAIL_PASS=votre-mot-de-passe
```

### Yahoo
```env
EMAIL_USER=votre-email@yahoo.com
EMAIL_PASS=mot-de-passe-app
```

### Autres Fournisseurs
Modifiez `server/services/emailService.js` pour utiliser votre configuration SMTP.

## 🔍 Dépannage

### Erreur "Invalid login"
- Vérifiez que l'email et le mot de passe sont corrects
- Pour Gmail, utilisez un mot de passe d'application, pas votre mot de passe normal

### Erreur "Connection timeout"
- Vérifiez votre connexion internet
- Certains réseaux bloquent les ports SMTP

### Erreur "Authentication failed"
- Activez l'authentification à 2 facteurs
- Générez un mot de passe d'application

## 📧 Template d'Email

L'email envoyé contient :
- Un design professionnel et responsive
- Un bouton cliquable pour réinitialiser
- Un lien de secours si le bouton ne fonctionne pas
- Instructions claires pour l'utilisateur
- Expiration du lien (1 heure)

## 🎯 Résultat

Une fois configuré, les utilisateurs recevront un email professionnel avec un lien pour réinitialiser leur mot de passe, et l'erreur "Erreur lors de l'envoi de l'email" disparaîtra.

## 🚀 Prochaines Étapes

1. Configurez l'email selon vos préférences
2. Testez la fonctionnalité complète
3. Personnalisez le template d'email si nécessaire
4. Configurez un domaine personnalisé pour les emails de production
