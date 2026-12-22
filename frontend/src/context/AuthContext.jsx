import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
  "https://squirell-oucd.onrender.com";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("squirrel_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem("squirrel_token") || "");
  const [loading, setLoading] = useState(false);

  // Auth modal open/close state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalView, setAuthModalView] = useState("login");

  const openAuthModal = (mode = "login") => {
    const validMode = mode === "signup" || mode === "forgot" ? mode : "login";
    setAuthModalView(validMode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const saveSession = (userData, authToken) => {
    if (userData) {
      setUser(userData);
      localStorage.setItem("squirrel_user", JSON.stringify(userData));
    }
    if (authToken) {
      setToken(authToken);
      localStorage.setItem("squirrel_token", authToken);
    }
  };

  const clearSession = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("squirrel_user");
    localStorage.removeItem("squirrel_token");
  };

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/api/auth/me/`, {
      headers: { Authorization: `Token ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          saveSession(data.user, token);
        }
      })
      .catch(() => {});
  }, []);

  const sendOtp = async ({ full_name, email, phone, password }) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/send-otp/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP.");
      return data;
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async ({ otp, otp_token, email }) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/verify-otp/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp, otp_token, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid or expired OTP.");
      saveSession(data.user, data.token);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const login = async ({ email, identifier, password }) => {
    setLoading(true);
    try {
      const loginId = identifier || email;
      const res = await fetch(`${API_BASE_URL}/api/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginId, identifier: loginId, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid credentials.");
      saveSession(data.user, data.token);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const sendForgotOtp = async ({ email }) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password/send-otp/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send reset OTP.");
      return data;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async ({ otp, reset_token, email, new_password }) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password/reset/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp, reset_token, email, new_password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset password.");
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await fetch(`${API_BASE_URL}/api/auth/logout/`, {
          method: "POST",
          headers: { Authorization: `Token ${token}` },
        });
      }
    } catch {
      // Ignore network errors on logout
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        isAuthModalOpen,
        authModalView,
        openAuthModal,
        closeAuthModal,
        sendOtp,
        verifyOtp,
        login,
        sendForgotOtp,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}