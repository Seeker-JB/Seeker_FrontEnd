import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

// Create the auth context
const AuthContext = createContext();

// Create a provider component
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on initial load
  useEffect(() => {
    const checkAuth = () => {
      if (authService.isAuthenticated()) {
        setCurrentUser({
          email: authService.getCurrentUser().email,
        });
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      const response = await authService.login(credentials);
      if (response.success) {
        setCurrentUser({
          email: response.email,
        });
        return { success: true };
      } else {
        return { success: false, message: 'Login failed' };
      }
    } catch (error) {
      return { success: false, message: error.message || 'Login failed' };
    }
  };

  // Register user function
  const registerUser = async (userData) => {
    try {
      const response = await authService.registerUser(userData);
      return { success: true, message: response.message || 'Registration successful' };
    } catch (error) {
      return { success: false, message: error.message || 'Registration failed' };
    }
  };

  // Register business function
  const registerBusiness = async (businessData) => {
    try {
      const response = await authService.registerBusiness(businessData);
      return { success: true, message: response.message || 'Registration successful' };
    } catch (error) {
      return { success: false, message: error.message || 'Registration failed' };
    }
  };

  // Logout function
  const logout = () => {
    authService.logout();
    setCurrentUser(null);
  };

  // Context value to be provided
  const value = {
    currentUser,
    loading,
    login,
    logout,
    registerUser,
    registerBusiness,
    isAuthenticated: !!currentUser
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  return useContext(AuthContext);
};

export default AuthContext;