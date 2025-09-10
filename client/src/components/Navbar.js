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
        <div className="flex justify-between h-14 sm:h-16">
          {/* Logo et navigation principale */}
          <div className="flex items-center">
            {/* Bouton menu - visible pour tous les utilisateurs connectés */}
            {isAuthenticated && (
              <button
                onClick={onMenuClick}
                className="p-2 rounded-md text-white hover:text-gray-200 hover:bg-green-700"
              >
                <Menu className="h-6 w-6" />
              </button>
            )}


            {/* Logo */}
            <Link to="/" className="flex items-center ml-2">
              <div className="flex-shrink-0 flex items-center">
                <div className="h-8 w-8 bg-primary-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm font-heading">GD</span>
                </div>
              </div>
            </Link>

            {/* Navigation desktop */}
            <div className="hidden md:ml-4 md:flex md:space-x-2 lg:space-x-3">
              <Link
                to="/"
                className={`inline-flex items-center px-3 py-2 border-b-2 text-base font-medium font-body transition-colors duration-200 ${
                  isActive('/') 
                    ? 'border-white text-white' 
                    : 'border-transparent text-green-100 hover:border-green-200 hover:text-white'
                }`}
              >
                Accueil
              </Link>
              <Link
                to="/reports"
                className={`inline-flex items-center px-3 py-2 border-b-2 text-base font-medium font-body transition-colors duration-200 ${
                  isActive('/reports') 
                    ? 'border-white text-white' 
                    : 'border-transparent text-green-100 hover:border-green-200 hover:text-white'
                }`}
              >
                Signalements
              </Link>
              <Link
                to="/map"
                className={`inline-flex items-center px-3 py-2 border-b-2 text-base font-medium font-body transition-colors duration-200 ${
                  isActive('/map') 
                    ? 'border-white text-white' 
                    : 'border-transparent text-green-100 hover:border-green-200 hover:text-white'
                }`}
              >
                Carte
              </Link>
              <Link
                to="/calendar"
                className={`inline-flex items-center px-3 py-2 border-b-2 text-base font-medium font-body transition-colors duration-200 ${
                  isActive('/calendar') 
                    ? 'border-white text-white' 
                    : 'border-transparent text-green-100 hover:border-green-200 hover:text-white'
                }`}
              >
                Planning
              </Link>
              <Link
                to="/articles"
                className={`inline-flex items-center px-3 py-2 border-b-2 text-base font-medium font-body transition-colors duration-200 ${
                  isActive('/articles') 
                    ? 'border-white text-white' 
                    : 'border-transparent text-green-100 hover:border-green-200 hover:text-white'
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
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="block w-40 pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-body"
                />
              </div>
            </form>

            {/* Bouton créer signalement */}
            {isAuthenticated && (
              <Link
                to="/reports/create"
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-500 hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200 font-body"
              >
                <Plus className="h-4 w-4 mr-1" />
                Signaler
              </Link>
            )}

            {/* Notifications */}
            {isAuthenticated && (
              <button className="p-2 text-green-100 hover:text-white relative">
                <Bell className="h-6 w-6" />
                <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-accent-500 ring-2 ring-green-800"></span>
              </button>
            )}

            {/* Menu utilisateur */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary-600" />
                  </div>
                  <span className="ml-2 text-white font-medium hidden sm:block font-body">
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
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-green-100 hover:text-white px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap font-body transition-colors duration-200"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm leading-4 font-medium rounded-lg text-white bg-secondary-500 hover:bg-secondary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary-500 whitespace-nowrap font-body transition-colors duration-200"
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
