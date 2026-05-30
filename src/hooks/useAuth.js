import React, { createContext, useContext, useState, useEffect } from "react";
import { subscribeAuthState, loginUser, registerUser, logoutUser, updateOwnerProfile } from "../firebase/auth";

const AuthContext = createContext({
  user: null,
  loading: true,
  error: null,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  updateProfile: async () => {}
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeAuthState((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      const u = await loginUser(email, password);
      setUser(u); // Set user state immediately to avoid race conditions
      setLoading(false);
      return u;
    } catch (err) {
      setLoading(false);
      setError(err.message || "Failed to log in");
      throw err;
    }
  };

  const register = async (email, password, name, factoryName) => {
    setError(null);
    setLoading(true);
    try {
      const u = await registerUser(email, password, name, factoryName);
      setUser(u); // Set user state immediately to avoid race conditions
      setLoading(false);
      return u;
    } catch (err) {
      setLoading(false);
      setError(err.message || "Failed to register");
      throw err;
    }
  };

  const logout = async () => {
    setError(null);
    setLoading(true);
    try {
      await logoutUser();
      setUser(null);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      setError(err.message || "Failed to log out");
      throw err;
    }
  };

  const updateProfile = async (name, factoryName) => {
    if (!user) return;
    setLoading(true);
    try {
      await updateOwnerProfile(user.uid, name, factoryName);
      setUser(prev => prev ? { ...prev, name, factoryName } : null);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      setError(err.message || "Failed to update profile");
      throw err;
    }
  };

  return React.createElement(
    AuthContext.Provider,
    { value: { user, loading, error, login, register, logout, updateProfile } },
    children
  );
};

export const useAuth = () => useContext(AuthContext);
