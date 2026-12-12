import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const TOKEN_KEY = 'squirrel_auth_token';
const USER_KEY = 'squirrel_auth_user';
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  const openAuthModal = (mode = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => setIsAuthModalOpen(false);

  const persistSession = (userData, accessToken) => {
    setUser(userData);
    setToken(accessToken);
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  useEffect(() => {
    const handleOpenEvent = (e) => {
      openAuthModal(e?.detail?.mode || 'login');
    };
    window.addEventListener('squirrel:openAuthModal', handleOpenEvent);
    return () => window.removeEventListener('squirrel:openAuthModal', handleOpenEvent);
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    axios
      .get(`${API_BASE_URL}/api/auth/me/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
        }
      })
      .catch((err) => {
        if (err?.response?.status === 401) {
          logout();
        }
      })
      .finally(() => setLoading(false));
  }, [token]);

  const sendOtp = async (payload) => {
    const res = await axios.post(`${API_BASE_URL}/api/auth/send-otp/`, payload);
    return res.data;
  };

  const verifyOtp = async ({ email, otp, purpose, password }) => {
    const res = await axios.post(`${API_BASE_URL}/api/auth/verify-otp/`, {
      email,
      otp,
      purpose,
      password,
    });
    persistSession(res.data.user, res.data.access);
    closeAuthModal();
    return res.data.user;
  };

  const login = async (email, password) => {
    const res = await axios.post(`${API_BASE_URL}/api/auth/login/`, { email, password });
    persistSession(res.data.user, res.data.access);
    closeAuthModal();
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        sendOtp,
        verifyOtp,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}