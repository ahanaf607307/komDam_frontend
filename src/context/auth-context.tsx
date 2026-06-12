"use client";

import React, { createContext, useState, useEffect, useContext, ReactNode } from "react";
import { api } from "../utils/axios";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

// Define User Type
export interface User {
  id: string;
  name: string;
  email: string;
  role: "SYSTEM_OWNER" | "MANAGER" | "CUSTOMER";
  avatarUrl?: string | null;
  avatarUrlPath?: string | null;
  isVerified: boolean;
  isBlocked: boolean;
  oauthProvider: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<any>;
  register: (formData: FormData) => Promise<any>;
  logout: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
  updateProfile: (formData: FormData) => Promise<any>;
  uploadAvatar: (file: File) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();
  const queryClient = useQueryClient();

  // On mount: read token & user from localStorage, then query profile to verify it's valid
  useEffect(() => {
    const initializeAuth = async () => {
      if (typeof window !== "undefined") {
        const storedToken = localStorage.getItem("accessToken");
        const storedUser = localStorage.getItem("user");

        if (storedToken && storedUser) {
          setAccessToken(storedToken);
          setUser(JSON.parse(storedUser));
          
          try {
            // Confirm the token is still valid by getting fresh profile info
            const res = await api.get("/user/profile/me");
            const freshUser = res.data.data;
            setUser(freshUser);
            localStorage.setItem("user", JSON.stringify(freshUser));
          } catch (err) {
            console.error("Token verification failed, logging out", err);
            // Session expired, clear tokens
            localStorage.removeItem("accessToken");
            localStorage.removeItem("user");
            setAccessToken(null);
            setUser(null);
          }
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  // Listen for auth-expired event (e.g. from Axios interceptor)
  useEffect(() => {
    const handleAuthExpired = () => {
      setAccessToken(null);
      setUser(null);
    };
    if (typeof window !== "undefined") {
      window.addEventListener("auth-expired", handleAuthExpired);
      return () => window.removeEventListener("auth-expired", handleAuthExpired);
    }
  }, []);

  // Login handler
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      const { accessToken: token, user: userData } = res.data.data;
      
      setAccessToken(token);
      setUser(userData);
      
      localStorage.setItem("accessToken", token);
      localStorage.setItem("user", JSON.stringify(userData));
      
      setIsLoading(false);
      return res.data;
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  // Register handler (Multipart Form Data)
  const register = async (formData: FormData) => {
    setIsLoading(true);
    try {
      const res = await api.post("/user/register", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setIsLoading(false);
      return res.data;
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  // Refresh user profile
  const refreshUserProfile = async () => {
    try {
      const res = await api.get("/user/profile/me");
      const freshUser = res.data.data;
      setUser(freshUser);
      localStorage.setItem("user", JSON.stringify(freshUser));
    } catch (err) {
      console.error("Could not refresh profile", err);
    }
  };

  // Update profile handler (Multipart Form Data)
  const updateProfile = async (formData: FormData) => {
    try {
      const res = await api.patch("/user/update-profile", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      const updatedUser = res.data.data;
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return res.data;
    } catch (err) {
      throw err;
    }
  };

  // Upload avatar handler (Multipart Form Data)
  const uploadAvatar = async (file: File) => {
    const formData = new FormData();
    formData.append("avatar", file);
    try {
      const res = await api.patch("/user/upload-avatar", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      const updatedUser = res.data.data;
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return res.data;
    } catch (err) {
      throw err;
    }
  };

  // Logout handler
  const logout = async () => {
    setIsLoading(true);
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout request failed in backend, clearing locally", err);
    } finally {
      queryClient.clear();
      setAccessToken(null);
      setUser(null);
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      setIsLoading(false);
      router.push("/auth/login");
    }
  };

  const isAuthenticated = !!accessToken;

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        refreshUserProfile,
        updateProfile,
        uploadAvatar,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
