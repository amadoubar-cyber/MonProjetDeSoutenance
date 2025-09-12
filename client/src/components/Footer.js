import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Phone, 
  Mail, 
  MapPin, 
  Facebook, 
  Twitter, 
  Instagram,
  Github,
  ArrowUp
} from 'lucide-react';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-gray-900 text-white">
      {/* Bouton retour en haut */}
      <div className="flex justify-center py-4 border-b border-gray-800">
        <button
          onClick={scrollToTop}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors duration-200"
        >
          <ArrowUp className="h-4 w-4" />
          <span className="text-base">Retour en haut</span>
        </button>
      </div>

      {/* Contenu principal du footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
          {/* Logo et description */}
          <div className="lg:col-span-1">
            <div className="flex items-center mb-1">
              <div className="h-5 w-5 bg-green-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">GD</span>
              </div>
              <span className="ml-2 text-sm font-bold">Gestion Déchets</span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed mb-1">
              Plateforme de gestion intelligente des déchets pour une ville plus propre et durable.
            </p>
            <div className="flex space-x-3">
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Liens rapides */}
          <div>
            <h3 className="text-sm font-semibold mb-1">Liens rapides</h3>
            <ul className="space-y-0.5">
              <li>
                <Link to="/" className="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/reports" className="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
                  Signalements
                </Link>
              </li>
              <li>
                <Link to="/map" className="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
                  Carte Interactive
                </Link>
              </li>
              <li>
                <Link to="/calendar" className="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
                  Planning
                </Link>
              </li>
              <li>
                <Link to="/articles" className="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
                  Articles
                </Link>
              </li>
            </ul>
          </div>

          {/* Informations utiles */}
          <div>
            <h3 className="text-sm font-semibold mb-1">Informations</h3>
            <ul className="space-y-0.5">
              <li>
                <Link to="/about" className="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
                  À propos
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
                  Confidentialité
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
                  Conditions d'utilisation
                </Link>
              </li>
              <li>
                <Link to="/help" className="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
                  Aide
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold mb-1">Contact</h3>
            <div className="space-y-0.5">
              <div className="flex items-center">
                <MapPin className="h-3 w-3 text-green-500 mr-2" />
                <span className="text-gray-400 text-sm">Labé, République de Guinée</span>
              </div>
              <div className="flex items-center">
                <Phone className="h-3 w-3 text-green-500 mr-2" />
                <span className="text-gray-400 text-sm">+224 123 456 789</span>
              </div>
              <div className="flex items-center">
                <Mail className="h-3 w-3 text-green-500 mr-2" />
                <span className="text-gray-400 text-sm">contact@gestion-dechets.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Séparateur */}
        <div className="border-t border-gray-800 mt-1 pt-1">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center text-xs text-gray-400 mb-0.5 md:mb-0">
              <span>© 2024 Gestion Déchets. Tous droits réservés.</span>
            </div>
            <div className="flex items-center text-xs text-gray-400">
              <span>Fait avec</span>
              <Heart className="h-3 w-3 text-red-500 mx-1" />
              <span>pour Labé</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
