import { createContext, useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      const token = localStorage.getItem("laundry_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await apiRequest("/auth/me");
        setUser(data.user);
      } catch (_error) {
        localStorage.removeItem("laundry_token");
        localStorage.removeItem("laundry_user");
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const persistAuth = (payload) => {
    localStorage.setItem("laundry_token", payload.token);
    localStorage.setItem("laundry_user", JSON.stringify(payload.user));
    setUser(payload.user);
  };

  const login = async (credentials) => {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    persistAuth(data);
    return data;
  };

  const signup = async (payload) => {
    const data = await apiRequest("/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    persistAuth(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("laundry_token");
    localStorage.removeItem("laundry_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
