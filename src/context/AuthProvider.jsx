import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext.js";
import { authService } from "../services/authService";

import { setAccessToken, clearAccessToken } from "../auth/tokenStore";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      try {
        const data = await authService.refresh();

        if (!cancelled) {
          setUser(data.user);
        }
      } catch {
        if (!cancelled) {
          clearAccessToken();
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    const handleExpired = () => {
      clearAccessToken();
      setUser(null);
    };

    window.addEventListener("auth:expired", handleExpired);

    restoreSession();

    return () => {
      cancelled = true;

      window.removeEventListener("auth:expired", handleExpired);
    };
  }, []);

  const login = async (payload) => {
    const data = await authService.login(payload);

    setAccessToken(data.access_token);
    setUser(data.user);

    return data.user;
  };

  const register = async (payload) => {
    return authService.register(payload);
  };

  // NEW: Update authenticated user's profile
  const updateProfile = async (payload) => {
    const updatedUser = await authService.updateProfile(payload);

    setUser(updatedUser);

    return updatedUser;
  };

  const logout = async () => {
    await authService.logout();

    clearAccessToken();
    setUser(null);
  };

  const changePassword = async (payload) => {
    const data = await authService.changePassword(payload);

    clearAccessToken();
    setUser(null);

    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
