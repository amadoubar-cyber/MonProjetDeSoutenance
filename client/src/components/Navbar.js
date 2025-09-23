import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, User, LogOut, Bell, Search, Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Navbar = ({ onMenuClick, showMenu = false }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout, isAuthenticated } = useAuth();
  
  // Hooks doivent être appelés inconditionnellement
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsProfileOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/reports?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="bg-green-800 shadow-lg border-b border-green-700 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
        <div className="flex justify-between h-16 sm:h-18">
          {/* Logo et navigation principale */}
          <div className="flex items-center">
            {/* Bouton menu - visible pour tous les utilisateurs connectés */}
            {isAuthenticated && (
              <button
                onClick={onMenuClick}
                className="p-3 rounded-lg text-white hover:text-gray-200 hover:bg-gradient-to-r hover:from-green-500 hover:to-green-600 transition-all duration-300 hover:scale-105 shadow-sm hover:shadow-md hover:shadow-green-500/25"
              >
                <Menu className="h-6 w-6" />
              </button>
            )}


            {/* Logo */}
            <Link to="/" className="flex items-center ml-2 hover:scale-105 transition-transform duration-300">
              <div className="flex-shrink-0 flex items-center">
                <div className="h-8 w-8 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-lg hover:shadow-xl hover:shadow-primary-500/25 transition-all duration-300">
                  <span className="text-white font-bold text-sm font-heading">GD</span>
                </div>
              </div>
            </Link>

            {/* Navigation desktop */}
            <div className="hidden md:ml-4 md:flex md:space-x-1 lg:space-x-2">
              <Link
                to="/"
                className={`inline-flex items-center px-4 py-3 border-b-2 text-base font-medium font-body transition-all duration-300 hover:scale-105 rounded-lg ${
                  isActive('/') 
                    ? 'border-white text-white bg-gradient-to-r from-green-600 to-green-700 shadow-lg' 
                    : 'border-transparent text-green-100 hover:border-green-300 hover:text-white hover:bg-gradient-to-r hover:from-green-500 hover:to-green-600 hover:shadow-md hover:shadow-green-500/25'
                }`}
              >
                Accueil
              </Link>
              <Link
                to="/reports"
                className={`inline-flex items-center px-4 py-3 border-b-2 text-base font-medium font-body transition-all duration-300 hover:scale-105 rounded-lg ${
                  isActive('/reports') 
                    ? 'border-white text-white bg-gradient-to-r from-green-600 to-green-700 shadow-lg' 
                    : 'border-transparent text-green-100 hover:border-green-300 hover:text-white hover:bg-gradient-to-r hover:from-green-500 hover:to-green-600 hover:shadow-md hover:shadow-green-500/25'
                }`}
              >
                Signalements
              </Link>
              <Link
                to="/map"
                className={`inline-flex items-center px-4 py-3 border-b-2 text-base font-medium font-body transition-all duration-300 hover:scale-105 rounded-lg ${
                  isActive('/map') 
                    ? 'border-white text-white bg-gradient-to-r from-green-600 to-green-700 shadow-lg' 
                    : 'border-transparent text-green-100 hover:border-green-300 hover:text-white hover:bg-gradient-to-r hover:from-green-500 hover:to-green-600 hover:shadow-md hover:shadow-green-500/25'
                }`}
              >
                Carte
              </Link>
              <Link
                to="/calendar"
                className={`inline-flex items-center px-4 py-3 border-b-2 text-base font-medium font-body transition-all duration-300 hover:scale-105 rounded-lg ${
                  isActive('/calendar') 
                    ? 'border-white text-white bg-gradient-to-r from-green-600 to-green-700 shadow-lg' 
                    : 'border-transparent text-green-100 hover:border-green-300 hover:text-white hover:bg-gradient-to-r hover:from-green-500 hover:to-green-600 hover:shadow-md hover:shadow-green-500/25'
                }`}
              >
                Planning
              </Link>
              <Link
                to="/articles"
                className={`inline-flex items-center px-4 py-3 border-b-2 text-base font-medium font-body transition-all duration-300 hover:scale-105 rounded-lg ${
                  isActive('/articles') 
                    ? 'border-white text-white bg-gradient-to-r from-green-600 to-green-700 shadow-lg' 
                    : 'border-transparent text-green-100 hover:border-green-300 hover:text-white hover:bg-gradient-to-r hover:from-green-500 hover:to-green-600 hover:shadow-md hover:shadow-green-500/25'
                }`}
              >
                Articles
              </Link>
            </div>
          </div>

          {/* Recherche et actions */}
          <div className="flex items-center space-x-1">
            {/* Barre de recherche */}
            <form onSubmit={handleSearch} className="hidden lg:block">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="block w-44 pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-base font-body transition-all duration-300 hover:border-primary-400 hover:shadow-md hover:shadow-primary-500/25 focus:shadow-lg focus:shadow-primary-500/25"
                />
              </div>
            </form>

            {/* Bouton créer signalement */}
            {isAuthenticated && (
              <Link
                to="/reports/create"
                className="inline-flex items-center px-4 py-2.5 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 font-body hover:scale-105 shadow-lg hover:shadow-xl hover:shadow-blue-500/25"
              >
                <Plus className="h-5 w-5 mr-2" />
                Signaler
              </Link>
            )}

            {/* Notifications */}
            {isAuthenticated && (
              <button className="p-3 text-green-100 hover:text-white relative hover:bg-gradient-to-r hover:from-green-500 hover:to-green-600 rounded-lg transition-all duration-300 hover:scale-105 shadow-sm hover:shadow-md hover:shadow-green-500/25">
                <Bell className="h-6 w-6" />
                <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-green-800 animate-pulse"></span>
              </button>
            )}

            {/* Menu utilisateur */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center text-base rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 hover:bg-gradient-to-r hover:from-green-500 hover:to-green-600 transition-all duration-300 hover:scale-105 shadow-sm hover:shadow-md hover:shadow-green-500/25"
                >
                  <div className="h-9 w-9 rounded-full bg-primary-100 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary-600" />
                  </div>
                  <span className="ml-3 text-white font-medium hidden sm:block font-body">
                    {user?.firstName} {user?.lastName}
                  </span>
                </button>

                {/* Menu déroulant */}
                {isProfileOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-lg shadow-lg bg-white ring-1 ring-gray-200 focus:outline-none z-50">
                    <div className="py-1">
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-body"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <User className="h-4 w-4 mr-3" />
                        Mon profil
                      </Link>
                      {user?.role === 'admin' && (
                        <Link
                          to="/admin"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-body"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <User className="h-4 w-4 mr-3" />
                          Administration
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-body"
                      >
                        <LogOut className="h-4 w-4 mr-3" />
                        Déconnexion
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-green-100 hover:text-white px-4 py-2.5 rounded-lg text-base font-medium whitespace-nowrap font-body transition-all duration-300 hover:bg-gradient-to-r hover:from-green-500 hover:to-green-600 hover:scale-105 shadow-sm hover:shadow-md hover:shadow-green-500/25"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center px-5 py-2.5 border border-transparent text-base leading-5 font-medium rounded-lg text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 whitespace-nowrap font-body transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl hover:shadow-orange-500/25"
                >
                  S'inscrire
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
