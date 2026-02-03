import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';

/**
 * Auth Context
 * ─────────────────────────────────────────────────────────
 * Provides global authentication state to the entire app.
 *
 * WHAT IT MANAGES:
 * - user: The logged-in user object (null if not logged in)
 * - token: JWT stored in localStorage
 * - loading: True while checking if user is already logged in on mount
 *
 * ROLES:
 * - user: Can browse and buy products
 * - seller: Can sell products + all user abilities
 * - admin: Full access to everything
 *
 * USAGE IN COMPONENTS:
 *   const { user, login, logout, isAdmin, isSeller } = useAuth();
 */

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // True on initial load

  // Check for existing session on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const { user: userData } = await authService.getMe();
          setUser(userData);
        } catch {
          // Token is invalid/expired — clean up
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // Login: save token + user to state and localStorage
  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    setUser(response.user);
    return response;
  }, []);

  // Register: same flow as login
  const register = useCallback(async (userData) => {
    const response = await authService.register(userData);
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    setUser(response.user);
    return response;
  }, []);

  // Update user state (e.g., after becoming a seller)
  const updateUser = useCallback((newUserData, newToken = null) => {
    setUser(newUserData);
    localStorage.setItem('user', JSON.stringify(newUserData));
    if (newToken) {
      localStorage.setItem('token', newToken);
    }
  }, []);

  // Logout: clear everything
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  // Convenience getters
  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';
  const isSeller = user?.role === 'seller' || user?.role === 'admin';

  const value = {
    user,
    loading,
    isAuthenticated,
    isAdmin,
    isSeller,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook for easy access
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
