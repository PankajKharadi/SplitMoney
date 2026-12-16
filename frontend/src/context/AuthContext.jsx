

import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('splitmoney_user');
    return saved ? JSON.parse(saved) : null;
  });

  const loginSession = (token, userData) => {
    localStorage.setItem('splitmoney_token', token);
    localStorage.setItem('splitmoney_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logoutSession = () => {
    localStorage.removeItem('splitmoney_token');
    localStorage.removeItem('splitmoney_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginSession, logoutSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);