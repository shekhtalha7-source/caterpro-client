
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { apiRequest } from "@/lib/api";

export type UserRole = "admin" | "cateringManager" | "customer";

export interface AuthUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: string;
  isApproved?: boolean;
  isActive?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchCurrentUser(): Promise<AuthUser> {
  const response = await apiRequest<AuthUser | { user: AuthUser }>(
    "/auth/me"
  );

  return "user" in response ? response.user : response;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const requestId = useRef(0);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    const currentRequestId = ++requestId.current;

    setLoading(true);

    try {
      const currentUser = await fetchCurrentUser();

      if (currentRequestId === requestId.current) {
        setUser(currentUser);
        return currentUser;
      }

      return null;
    } catch (error) {
      if (currentRequestId === requestId.current) {
        console.error("Failed to load current user:", error);
        setUser(null);
      }

      return null;
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false);
      }
    }
  }, []);

 

   useEffect(() => {
  const timer = setTimeout(() => {
    void refreshUser();
  }, 0);

  return () => {
    clearTimeout(timer);
    requestId.current++;
  };
}, [refreshUser]);

  const logout = async () => {
    requestId.current++;

    try {
      await apiRequest("/auth/logout", {
        method: "POST",
      });
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      setUser(null);
      setLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    refreshUser,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
