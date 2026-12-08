import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('medislot_auth');
    return saved ? JSON.parse(saved) : { user: null, token: null, role: null };
  });

  const login = ({ user, token }) => {
    const nextAuth = { user, token, role: user.role };
    setAuth(nextAuth);
    localStorage.setItem('medislot_auth', JSON.stringify(nextAuth));
  };

  const logout = () => {
    setAuth({ user: null, token: null, role: null });
    localStorage.removeItem('medislot_auth');
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
