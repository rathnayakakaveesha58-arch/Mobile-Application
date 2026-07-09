import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../config/firebase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Listen for auth state changes (works for real Firebase or local AsyncStorage mock)
    const unsubscribe = authService.onAuthStateChanged((usr) => {
      setUser(usr);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const loggedUser = await authService.login(email, password);
      setUser(loggedUser);
      setLoading(false);
      return { success: true };
    } catch (err) {
      setLoading(false);
      let errMsg = "Failed to sign in. Please check your credentials.";
      if (err.code === 'auth/invalid-credential' || err.message === 'auth/invalid-credential') {
        errMsg = "Incorrect email or password.";
      } else if (err.code === 'auth/user-not-found' || err.message === 'auth/user-not-found') {
        errMsg = "No account found with this email.";
      } else if (err.code === 'auth/wrong-password' || err.message === 'auth/wrong-password') {
        errMsg = "Incorrect password.";
      } else if (err.code === 'auth/invalid-email' || err.message === 'auth/invalid-email') {
        errMsg = "Please enter a valid email address.";
      }
      setError(errMsg);
      return { success: false, error: errMsg };
    }
  };

  const register = async (email, password, displayName) => {
    setLoading(true);
    setError(null);
    try {
      const newUser = await authService.register(email, password, displayName);
      setUser(newUser);
      setLoading(false);
      return { success: true };
    } catch (err) {
      setLoading(false);
      let errMsg = "Failed to create an account.";
      if (err.code === 'auth/email-already-in-use' || err.message === 'auth/email-already-in-use') {
        errMsg = "This email is already registered.";
      } else if (err.code === 'auth/weak-password' || err.message === 'auth/weak-password') {
        errMsg = "Password should be at least 6 characters.";
      } else if (err.code === 'auth/invalid-email' || err.message === 'auth/invalid-email') {
        errMsg = "Please enter a valid email address.";
      }
      setError(errMsg);
      return { success: false, error: errMsg };
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUser(null);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      console.error("Logout error", err);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, clearError }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
