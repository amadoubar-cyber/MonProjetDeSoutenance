import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

// État initial
const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  isLoading: true,
  error: null
};

// Actions
const authActions = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  REGISTER_START: 'REGISTER_START',
  REGISTER_SUCCESS: 'REGISTER_SUCCESS',
  REGISTER_FAILURE: 'REGISTER_FAILURE',
  LOAD_USER_START: 'LOAD_USER_START',
  LOAD_USER_SUCCESS: 'LOAD_USER_SUCCESS',
  LOAD_USER_FAILURE: 'LOAD_USER_FAILURE',
  UPDATE_PROFILE: 'UPDATE_PROFILE',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case authActions.LOGIN_START:
    case authActions.REGISTER_START:
    case authActions.LOAD_USER_START:
      return {
        ...state,
        isLoading: true,
        error: null
      };

    case authActions.LOGIN_SUCCESS:
    case authActions.REGISTER_SUCCESS:
      localStorage.setItem('token', action.payload.token);
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null
      };

    case authActions.LOAD_USER_SUCCESS:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null
      };

    case authActions.LOGIN_FAILURE:
    case authActions.REGISTER_FAILURE:
    case authActions.LOAD_USER_FAILURE:
      localStorage.removeItem('token');
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload
      };

    case authActions.LOGOUT:
      localStorage.removeItem('token');
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      };

    case authActions.UPDATE_PROFILE:
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      };

    case authActions.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };

    default:
      return state;
  }
};

// Provider
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Charger les informations de l'utilisateur
  const loadUser = async () => {
    try {
      dispatch({ type: authActions.LOAD_USER_START });
      
      // Vérifier que le token existe
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Aucun token trouvé');
      }
      
      // Appeler l'API réelle pour récupérer les informations de l'utilisateur
      const response = await authAPI.getMe();
      
      dispatch({ 
        type: authActions.LOAD_USER_SUCCESS, 
        payload: response.data.user 
      });
    } catch (error) {
      console.error('❌ Erreur lors du chargement de l\'utilisateur:', error);
      
      // Si l'erreur est 401, le token est invalide, on le supprime
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
      }
      
      dispatch({ 
        type: authActions.LOAD_USER_FAILURE, 
        payload: error.response?.data?.message || 'Erreur de chargement' 
      });
    }
  };

  // Charger l'utilisateur au démarrage
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        // Vérifier que le token est valide en appelant l'API
        await loadUser();
      } else {
        // Pas de token, marquer comme non authentifié
        dispatch({ type: authActions.LOAD_USER_FAILURE, payload: null });
      }
    };

    initializeAuth();
  }, []);

  // Connexion
  const login = async (credentials) => {
    try {
      dispatch({ type: authActions.LOGIN_START });
      const response = await authAPI.login(credentials);
      dispatch({ 
        type: authActions.LOGIN_SUCCESS, 
        payload: response.data 
      });
      toast.success('Connexion réussie !');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de connexion';
      dispatch({ 
        type: authActions.LOGIN_FAILURE, 
        payload: message 
      });
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Inscription
  const register = async (userData) => {
    try {
      dispatch({ type: authActions.REGISTER_START });
      const response = await authAPI.register(userData);
      dispatch({ 
        type: authActions.REGISTER_SUCCESS, 
        payload: response.data 
      });
      toast.success('Compte créé avec succès !');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur d\'inscription';
      dispatch({ 
        type: authActions.REGISTER_FAILURE, 
        payload: message 
      });
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Déconnexion
  const logout = () => {
    dispatch({ type: authActions.LOGOUT });
    toast.success('Déconnexion réussie');
  };

  // Mettre à jour le profil
  const updateProfile = async (profileData) => {
    try {
      const response = await authAPI.updateProfile(profileData);
      dispatch({ 
        type: authActions.UPDATE_PROFILE, 
        payload: response.data.user 
      });
      toast.success('Profil mis à jour avec succès !');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de mise à jour';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Changer le mot de passe
  const changePassword = async (passwordData) => {
    try {
      await authAPI.changePassword(passwordData);
      toast.success('Mot de passe modifié avec succès !');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de changement de mot de passe';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Mot de passe oublié
  const forgotPassword = async (email) => {
    try {
      await authAPI.forgotPassword(email);
      toast.success('Email de réinitialisation envoyé !');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de l\'envoi de l\'email';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Réinitialiser le mot de passe
  const resetPassword = async (token, password) => {
    try {
      await authAPI.resetPassword(token, password);
      toast.success('Mot de passe réinitialisé avec succès !');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de la réinitialisation';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Effacer les erreurs
  const clearError = () => {
    dispatch({ type: authActions.CLEAR_ERROR });
  };

  // Vérifier si l'utilisateur a un rôle spécifique
  const hasRole = (role) => {
    return state.user?.role === role;
  };

  // Vérifier si l'utilisateur est admin
  const isAdmin = () => {
    return state.user?.role === 'admin';
  };

  // Vérifier si l'utilisateur est collecteur
  const isCollector = () => {
    return state.user?.role === 'collector';
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    clearError,
    hasRole,
    isAdmin,
    isCollector,
    loadUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personnalisé
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};

export default AuthContext;




