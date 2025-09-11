import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Home, AlertTriangle, Map, Calendar, FileText, User, BarChart3, Truck, Clock, Users, Edit3 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  const navigation = [
    { name: 'Accueil', href: '/', icon: Home },
    { name: 'Signalements', href: '/reports', icon: AlertTriangle },
    { name: 'Carte Interactive', href: '/map', icon: Map },
    { name: 'Planning', href: '/calendar', icon: Calendar },
    { name: 'Articles', href: '/articles', icon: FileText },
    { name: 'Mon Profil', href: '/profile', icon: User },
  ];

  const adminNavigation = [
    { name: 'Tableau de bord', href: '/admin', icon: BarChart3 },
    { name: 'Gestion des plannings', href: '/admin/planning', icon: Calendar },
    { name: 'Gestion des Utilisateurs', href: '/admin/users', icon: Users },
    { name: 'Gestion des Articles', href: '/admin/articles', icon: Edit3 },
    { name: 'Historique des collectes', href: '/admin/history', icon: Clock },
  ];

  const collectorNavigation = [
    { name: 'Mes collectes', href: '/collector/schedule', icon: Truck },
    { name: 'Zones assignées', href: '/collector/zones', icon: Map },
  ];

  const getNavigationItems = () => {
    if (user?.role === 'admin') {
      return adminNavigation;
    } else if (user?.role === 'collector') {
      return collectorNavigation;
    }
    return navigation;
  };

  return (
    <>
      {/* Overlay mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center">
            <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">GD</span>
            </div>
            <span className="ml-2 text-lg font-semibold text-gray-900">
              {user?.role === 'admin' ? 'Administration' : 'Menu'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-6 px-3">
          <div className="space-y-1">
            {getNavigationItems().map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={onClose}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                    isActive(item.href)
                      ? 'bg-primary-100 text-primary-900'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon
                    className={`mr-3 h-5 w-5 flex-shrink-0 ${
                      isActive(item.href)
                        ? 'text-primary-500'
                        : 'text-gray-400 group-hover:text-gray-500'
                    }`}
                  />
                  {item.name}
                </Link>
              );
            })}
          </div>

          {/* Section utilisateur */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="px-3">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {user?.role === 'admin' ? 'Administrateur' : 
                     user?.role === 'collector' ? 'Collecteur' : 'Citoyen'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
};

export default Sidebar;

