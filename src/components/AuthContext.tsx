// src/components/AuthContext.tsx
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { apiService } from "../services/apiService";

// -------------------- TYPES --------------------
interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  token: string | null;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

// -------------------- CONTEXT --------------------
const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        try {
          setToken(storedToken);
          setIsAuthenticated(true);

          // ✅ If you have a backend endpoint for current user, fetch it here
          // const userProfile = await apiService.getUserProfile();
          // setUser(userProfile);

          // Otherwise, you could decode the JWT to get user info
        } catch (error) {
          // Token invalid → clear everything
          localStorage.removeItem("token");
          setIsAuthenticated(false);
          setUser(null);
          setToken(null);
        }
      }
    };

    initializeAuth();
  }, []);

  // -------------------- LOGIN --------------------
  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await apiService.login({ email, password });

      // Save token
      localStorage.setItem("token", response.token);
      setToken(response.token);
      setIsAuthenticated(true);

      // ✅ Fetch user profile if available
      // const userProfile = await apiService.getUserProfile();
      // setUser(userProfile);

    } catch (error) {
      throw error;
    }
  }, []);

  // -------------------- LOGOUT --------------------
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
    setUser(null);
    setToken(null);
    apiService.logout();
  }, []);

  // -------------------- UPDATE API SERVICE HEADERS --------------------
  useEffect(() => {
    if (token) {
      // update axios default header
      (apiService as any).api.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${token}`;
    }
  }, [token]);

  // -------------------- PROVIDER VALUE --------------------
  const value: AuthContextType = {
    isAuthenticated,
    user,
    login,
    logout,
    token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// -------------------- HOOK --------------------
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
