import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  AlertTriangle, 
  Map, 
  Calendar, 
  FileText, 
  Users, 
  CheckCircle,
  ArrowRight,
  Heart,
  Phone,
  Mail,
  Github
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import '../styles/animations.css';

const Home = () => {
  const { isAuthenticated } = useAuth(); // eslint-disable-line no-unused-vars

  // Requêtes API
  const { data: recentReports, isLoading: reportsLoading } = useQuery({
    queryKey: 'recentReports',
    queryFn: () => api.get('/reports?limit=5').then(res => res.data.reports || [])
  });
  const { data: featuredArticles, isLoading: articlesLoading } = useQuery({
    queryKey: 'featuredArticles',
    queryFn: () => api.get('/articles/featured').then(res => res.data.articles || [])
  });
  const { data: todaySchedule, isLoading: scheduleLoading } = useQuery({
    queryKey: 'todaySchedule',
    queryFn: () => api.get('/collection-schedule/today').then(res => res.data.schedules || [])
  });

  const stats = [
    { label: 'Signalements traités', value: '1,234', icon: CheckCircle, color: 'text-success-500' },
    { label: 'Zones couvertes', value: '45', icon: Map, color: 'text-primary-500' },
    { label: 'Collectes par mois', value: '890', icon: Calendar, color: 'text-accent-500' },
    { label: 'Citoyens actifs', value: '2,567', icon: Users, color: 'text-secondary-500' }
  ];



  return (
    <div className="min-h-screen space-y-6 px-4 sm:px-6 lg:px-8">
      {/* Hero Section - Bannière principale */}
      <div className="relative bg-gradient-to-br from-gray-800 via-gray-700 to-gray-900 rounded-3xl overflow-hidden shadow-2xl">
        <div className="absolute inset-0 bg-black/20"></div>
        
        {/* Image de fond environnementale */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2071&q=80" 
            alt="Ville propre et environnement" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-700/85 via-slate-800/85 to-slate-900/85"></div>
        </div>
        
        <div className="relative px-6 py-8 sm:px-8 sm:py-10 z-10">
          <div className="max-w-4xl mx-auto text-center">
                <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm font-medium mb-6 animate-fade-in-up font-body">
              <Heart className="w-4 h-4 mr-2" />
              Gestion des Déchets - Labé
                </div>
                
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 animate-fade-in-up delay-200 leading-tight font-heading">
              Ensemble, rendons notre ville plus propre !
                </h1>
                
            <p className="text-lg text-white/90 mb-6 animate-fade-in-up delay-300 leading-relaxed max-w-2xl mx-auto font-body">
              Participez activement à l'amélioration de la propreté de Labé. 
              Signalez les problèmes, consultez la carte interactive et contribuez 
              à un environnement plus sain pour tous.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center animate-fade-in-up delay-400">
                      <Link 
                        to="/map" 
                className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-semibold rounded-lg text-gray-800 bg-primary-500 hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all duration-300 hover:scale-105 hover:shadow-xl font-body w-full sm:w-auto"
                      >
                        <AlertTriangle className="w-6 h-6 mr-2" />
                Signaler un déchet
                      </Link>
                      <Link 
                        to="/map" 
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-lg font-semibold rounded-lg text-white bg-transparent hover:bg-white hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white transition-all duration-300 hover:scale-105 font-body w-full sm:w-auto"
                      >
                        <Map className="w-6 h-6 mr-2" />
                        Voir la carte
                      </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Objectif du site */}
      <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl p-4 sm:p-6 text-center shadow-lg">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 animate-fade-in-up font-heading">
            Notre Mission
          </h2>
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed animate-fade-in-up delay-200 font-body">
            Ce site a pour objectif d'aider les citoyens et la mairie à gérer les déchets : 
            signalements, suivi, sensibilisation et planification de la collecte. 
            Nous croyons qu'ensemble, nous pouvons créer un environnement plus propre 
            et plus durable pour la ville de Labé.
          </p>
        </div>
      </div>

      {/* Statistiques dynamiques */}
      <div className="bg-gradient-to-r from-gray-700 to-primary-600 rounded-lg p-4 sm:p-6 text-white shadow-lg">
        <div className="text-center mb-4">
          <h2 className="text-lg sm:text-xl font-bold mb-2 animate-fade-in-up font-heading">
            Statistiques Dynamiques
          </h2>
          <p className="text-gray-100 text-base animate-fade-in-up delay-200 font-body">
            Impact de notre communauté sur la propreté de Labé
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
              <div key={index} className="text-center group hover:scale-105 transition-all duration-300 animate-fade-in-up bg-white/10 backdrop-blur-sm rounded-lg p-3" style={{animationDelay: `${index * 0.1}s`}}>
                <Icon className={`h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-2 text-white transition-all duration-300 group-hover:scale-110`} />
                <div className="text-lg sm:text-xl font-bold text-white mb-1 transition-all duration-300 group-hover:scale-110 font-body">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-gray-100 font-body">
                  {stat.label}
              </div>
            </div>
          );
        })}
        </div>

        <div className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-3 animate-fade-in-up delay-500">
          <div className="flex items-center justify-center">
            <span className="text-lg mr-2">🚮</span>
            <span className="text-sm font-bold font-body">
              {recentReports?.length || 0} signalements actifs
            </span>
          </div>
        </div>
      </div>


      {/* Fonctionnalités principales */}
      <div>
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-2 animate-fade-in-up font-heading">
            Fonctionnalités Principales
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto animate-fade-in-up delay-200 text-sm font-body">
            Découvrez les principales actions que vous pouvez effectuer sur notre plateforme
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Signaler un déchet */}
          <Link
            to="/reports/create"
            className="group relative bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl p-6 text-white hover:scale-105 transition-all duration-300 animate-fade-in-up shadow-lg hover:shadow-2xl"
            style={{animationDelay: '0.1s'}}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold mb-3 font-heading">📍 Signaler un déchet</h3>
              <p className="text-primary-100 text-sm leading-relaxed font-body">
                Signalez rapidement les problèmes de déchets avec photos et géolocalisation précise
              </p>
        </div>
            {/* Effet de brillance au survol */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 rounded-2xl"></div>
          </Link>

          {/* 2. Carte interactive */}
          <Link
            to="/map"
            className="group relative bg-gradient-to-br from-secondary-500 to-secondary-600 rounded-xl p-6 text-white hover:scale-105 transition-all duration-300 animate-fade-in-up shadow-lg hover:shadow-2xl"
            style={{animationDelay: '0.2s'}}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <Map className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold mb-3 font-heading">🗺️ Carte interactive</h3>
              <p className="text-secondary-100 text-sm leading-relaxed font-body">
                Visualisez tous les signalements et zones de collecte sur une carte interactive de Labé
              </p>
            </div>
            {/* Effet de brillance au survol */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 rounded-2xl"></div>
          </Link>

          {/* 3. Calendrier de collecte */}
          <Link
            to="/calendar"
            className="group relative bg-gradient-to-br from-success-500 to-success-600 rounded-xl p-6 text-white hover:scale-105 transition-all duration-300 animate-fade-in-up shadow-lg hover:shadow-2xl"
            style={{animationDelay: '0.3s'}}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <Calendar className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold mb-3 font-heading">📅 Calendrier de collecte</h3>
              <p className="text-success-100 text-sm leading-relaxed font-body">
                Consultez les jours et zones de passage des camions de collecte
              </p>
            </div>
            {/* Effet de brillance au survol */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 rounded-2xl"></div>
          </Link>

          {/* 4. Statistiques */}
          <Link
            to="/statistics"
            className="group relative bg-gradient-to-br from-accent-500 to-accent-600 rounded-xl p-6 text-white hover:scale-105 transition-all duration-300 animate-fade-in-up shadow-lg hover:shadow-2xl"
            style={{animationDelay: '0.4s'}}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold mb-3 font-heading">📊 Statistiques</h3>
              <p className="text-accent-100 text-sm leading-relaxed font-body">
                Consultez les statistiques et l'évolution des signalements dans votre ville
              </p>
            </div>
            {/* Effet de brillance au survol */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 rounded-2xl"></div>
              </Link>
        </div>
      </div>

      {/* Section Sensibilisation rapide */}
      <div className="bg-gradient-to-br from-neutral-50 to-gray-100 rounded-xl p-4 shadow-lg">
        <div className="text-center mb-4">
          <h2 className="text-xl font-bold text-gray-900 mb-2 animate-fade-in-up font-heading">
            Sensibilisation Rapide
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto animate-fade-in-up delay-200 text-sm font-body">
            Quelques conseils simples pour contribuer à un environnement plus propre
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Conseil 1 - Trier les déchets */}
          <div className="text-center group hover:scale-105 transition-all duration-300 animate-fade-in-up" style={{animationDelay: '0.1s'}}>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform duration-300">
              <span className="text-lg">♻️</span>
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">Trier les déchets</h3>
            <p className="text-gray-600 text-xs">
              Séparez vos déchets recyclables des ordures ménagères
            </p>
          </div>

          {/* Conseil 2 - Éviter les dépôts sauvages */}
          <div className="text-center group hover:scale-105 transition-all duration-300 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform duration-300">
              <span className="text-lg">🚫</span>
                  </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">Éviter les dépôts sauvages</h3>
            <p className="text-gray-600 text-xs">
              Utilisez les points de collecte officiels
                  </p>
                  </div>

          {/* Conseil 3 - Recycler */}
          <div className="text-center group hover:scale-105 transition-all duration-300 animate-fade-in-up" style={{animationDelay: '0.3s'}}>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform duration-300">
              <span className="text-lg">🌱</span>
                </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">Recycler</h3>
            <p className="text-gray-600 text-xs">
              Donnez une seconde vie à vos objets
            </p>
          </div>
      </div>

        <div className="text-center">
          <Link 
            to="/articles" 
            className="inline-flex items-center px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition-colors duration-300 animate-fade-in-up delay-400 text-sm"
          >
            En savoir plus
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </div>


      {/* Footer */}
      <footer className="bg-gray-900 text-white rounded-xl overflow-hidden">
        <div className="px-4 py-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Logo et description */}
                        <div>
                <div className="flex items-center mb-2">
                  <Heart className="w-5 h-5 text-blue-400 mr-2" />
                  <h3 className="text-base font-bold">Gestion des Déchets - Labé</h3>
                </div>
                <p className="text-gray-300 text-xs mb-3">
                  Ensemble, rendons notre ville plus propre !
                </p>
                <div className="flex space-x-2">
                  <a href="https://facebook.com" className="w-6 h-6 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors duration-300">
                    <span className="text-xs">📘</span>
                  </a>
                  <a href="https://twitter.com" className="w-6 h-6 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors duration-300">
                    <span className="text-xs">🐦</span>
                  </a>
                  <a href="https://github.com" className="w-6 h-6 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors duration-300">
                    <Github className="w-3 h-3" />
                  </a>
                </div>
        </div>
        
              {/* Contact */}
              <div>
                <h4 className="text-sm font-semibold mb-2">Contact</h4>
                <div className="space-y-1">
              <div className="flex items-center">
                    <Mail className="w-3 h-3 text-blue-400 mr-2" />
                    <span className="text-gray-300 text-xs">contact@dechets-labe.gn</span>
              </div>
              <div className="flex items-center">
                    <Phone className="w-3 h-3 text-blue-400 mr-2" />
                    <span className="text-gray-300 text-xs">+224 123 456 789</span>
              </div>
              <div className="flex items-center">
                    <Map className="w-3 h-3 text-blue-400 mr-2" />
                    <span className="text-gray-300 text-xs">Labé, Guinée</span>
                </div>
                </div>
              </div>
              
              {/* Liens utiles */}
                <div>
                <h4 className="text-sm font-semibold mb-2">Liens utiles</h4>
                <div className="space-y-1">
                  <Link to="/about" className="block text-gray-300 hover:text-blue-400 transition-colors duration-300 text-xs">
                    À propos
                  </Link>
                  <Link to="/articles" className="block text-gray-300 hover:text-blue-400 transition-colors duration-300 text-xs">
                    Sensibilisation
                  </Link>
                  <Link to="/calendar" className="block text-gray-300 hover:text-blue-400 transition-colors duration-300 text-xs">
                    Calendrier
                  </Link>
                  <Link to="/statistics" className="block text-gray-300 hover:text-blue-400 transition-colors duration-300 text-xs">
                    Statistiques
                  </Link>
                </div>
                </div>
              </div>
              
            {/* Ligne de séparation */}
            <div className="border-t border-gray-700 mt-4 pt-3">
              <div className="flex flex-col md:flex-row justify-between items-center">
                <p className="text-gray-400 text-xs">
                  © 2024 Gestion des Déchets - Labé. Tous droits réservés.
                </p>
                <div className="flex space-x-3 mt-2 md:mt-0">
                  <a href="/legal" className="text-gray-400 hover:text-blue-400 transition-colors duration-300 text-xs">
                    Mentions légales
                  </a>
                  <a href="/terms" className="text-gray-400 hover:text-blue-400 transition-colors duration-300 text-xs">
                    CGU
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;





