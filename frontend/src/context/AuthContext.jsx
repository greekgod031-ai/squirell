import React, { createContext, useContext, useState, useEffect } from "react";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://squirell-oucd.onrender.com"
).replace(/\/$/, "");

export const AuthContext = createContext(null);

const extractErrorMessage = (data, fallback) => {
  if (!data) return fallback;
  if (typeof data.error === "string") return data.error;
  if (typeof data.detail === "string") return data.detail;
  if (typeof data.message === "string") return data.message;

  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const val = data[firstKey];
    if (Array.isArray(val) && val.length > 0) return `${firstKey}: ${val[0]}`;
    if (typeof val === "string") return `${firstKey}: ${val}`;
  }
  return fallback;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("squirrel_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("squirrel_token")
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && user) {
      localStorage.setItem("squirrel_token", token);
      localStorage.setItem("squirrel_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("squirrel_token");
      localStorage.removeItem("squirrel_user");
    }
  }, [token, user]);

  const sendOtp = async ({ full_name, email, phone, password }) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/send-otp/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name, email, phone, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractErrorMessage(data, "Failed to send OTP. Please check your details.")
        );
      }
      return data;
    } catch (err) {
      if (err.name === "TypeError") {
        throw new Error(
          "Unable to reach server. If Render free server was asleep, wait 30s and retry."
        );
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async ({ otp, otp_token }) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/verify-otp/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp, otp_token }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractErrorMessage(data, "Invalid or expired OTP. Please try again.")
        );
      }
      setToken(data.access);
      setUser(data.user);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const login = async ({ email, password }) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractErrorMessage(data, "Invalid Gmail address or password.")
        );
      }
      setToken(data.access);
      setUser(data.user);
      return data;
    } catch (err) {
      if (err.name === "TypeError") {
        throw new Error(
          "Unable to reach server. If Render free server was asleep, wait 30s and retry."
        );
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("squirrel_token");
    localStorage.removeItem("squirrel_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        sendOtp,
        verifyOtp,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
};

export default AuthProvider;