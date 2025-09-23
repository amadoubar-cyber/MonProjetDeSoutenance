# 🖼️ Carousel d'Images sur la Page d'Accueil

## ✅ **Fonctionnalité Implémentée**

J'ai créé un carousel d'images automatique sur la page d'accueil qui affiche les images `a1.jpeg` et `a2.jpeg` du dossier `public/images` avec rotation toutes les 5 secondes.

## 🎨 **Composant ImageCarousel**

### **Fonctionnalités :**
- ✅ **Rotation automatique** : Toutes les 5 secondes
- ✅ **Navigation manuelle** : Boutons précédent/suivant
- ✅ **Indicateurs** : Points de navigation
- ✅ **Compteur d'images** : Affichage "1 / 2"
- ✅ **Transitions fluides** : Fade in/out avec durée de 1 seconde
- ✅ **Overlay de texte** : Titre et description sur chaque image
- ✅ **Responsive** : Adapté mobile et desktop
- ✅ **Accessibilité** : Labels ARIA et navigation clavier

### **Configuration :**
```javascript
const carouselImages = [
  {
    src: '/images/a1.jpeg',
    alt: 'Image 1 - Gestion des déchets',
    title: 'Gestion des Déchets',
    description: 'Une ville propre pour tous'
  },
  {
    src: '/images/a2.jpeg',
    alt: 'Image 2 - Environnement',
    title: 'Protection de l\'Environnement',
    description: 'Ensemble pour un avenir durable'
  }
];
```

## 🎯 **Intégration sur la Page d'Accueil**

### **Remplacement de la Section Hero :**
- **Avant** : Image statique d'Unsplash
- **Après** : Carousel dynamique avec images locales

### **Caractéristiques :**
- **Hauteur** : `h-96 md:h-[500px]` (responsive)
- **Coins arrondis** : `rounded-3xl`
- **Ombre** : `shadow-2xl`
- **Rotation** : 5 secondes par image
- **Overlay** : Fond semi-transparent pour le texte

## 🎨 **Design et UX**

### **Navigation :**
- **Boutons** : Flèches gauche/droite avec effet hover
- **Indicateurs** : Points cliquables en bas
- **Compteur** : "1 / 2" en haut à droite
- **Auto-play** : Rotation automatique

### **Transitions :**
- **Durée** : 1 seconde de transition
- **Effet** : Fade in/out fluide
- **Easing** : `ease-in-out`

### **Responsive :**
- **Mobile** : Hauteur 384px (`h-96`)
- **Desktop** : Hauteur 500px (`md:h-[500px]`)
- **Boutons** : Adaptés à la taille d'écran

## 🔧 **Configuration Technique**

### **Props du Composant :**
```javascript
<ImageCarousel 
  images={carouselImages}      // Tableau d'images
  autoPlay={true}              // Rotation automatique
  interval={5000}              // 5 secondes
  className="w-full h-full"    // Classes CSS
/>
```

### **Images Supportées :**
- **Format** : JPEG, PNG, WebP
- **Chemin** : `/images/a1.jpeg`, `/images/a2.jpeg`
- **Alt text** : Descriptions accessibles
- **Titre/Description** : Affichés en overlay

## 📱 **Responsive Design**

### **Mobile (< 768px) :**
- Hauteur : 384px
- Boutons plus petits
- Texte adapté

### **Desktop (≥ 768px) :**
- Hauteur : 500px
- Boutons plus grands
- Meilleure visibilité

## 🎯 **Avantages**

### **1. Engagement Visuel**
- Images dynamiques et attrayantes
- Rotation automatique maintient l'attention
- Overlay de texte informatif

### **2. Performance**
- Images locales (pas de dépendance externe)
- Lazy loading des images
- Transitions optimisées

### **3. Accessibilité**
- Labels ARIA pour les boutons
- Navigation clavier
- Alt text descriptif

### **4. Maintenance**
- Facile d'ajouter de nouvelles images
- Configuration centralisée
- Code réutilisable

## 🚀 **Utilisation**

### **Ajouter une Nouvelle Image :**
1. Placer l'image dans `public/images/`
2. Ajouter l'entrée dans `carouselImages`
3. Redémarrer l'application

### **Modifier la Durée :**
```javascript
<ImageCarousel 
  interval={3000}  // 3 secondes au lieu de 5
/>
```

### **Désactiver l'Auto-play :**
```javascript
<ImageCarousel 
  autoPlay={false}
/>
```

## 📊 **Résultat Final**

### **Page d'Accueil :**
- ✅ **Carousel automatique** avec rotation toutes les 5 secondes
- ✅ **Images locales** `a1.jpeg` et `a2.jpeg`
- ✅ **Navigation manuelle** avec boutons et indicateurs
- ✅ **Overlay de texte** sur chaque image
- ✅ **Design responsive** adapté à tous les écrans
- ✅ **Transitions fluides** et professionnelles

---

**🎉 Le carousel d'images est maintenant actif sur la page d'accueil ! 🎉**

**🖼️ Les images `a1.jpeg` et `a2.jpeg` s'affichent en rotation toutes les 5 secondes ! 🚀**
