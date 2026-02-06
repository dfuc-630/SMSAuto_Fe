import React, { createContext, useContext, useState, useEffect } from "react";
import { getProfileFromLS, clearLS, getAccessTokenFromLS, setProfileToLS, LocalStorageEventTarget } from "../utils/auth";
import { User } from "../types";
// import authApi from "../apis/auth.api";

interface AuthContextType {
  user: User | null;
  setIsAuthenticated: (value: boolean) => void;
  logout: () => void;
  isLoading: boolean;
  checkAndSetUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Function để kiểm tra và set user từ token
  const checkAndSetUser = () => {
    try {
      const token = getAccessTokenFromLS();
      if (token) {
        // Có token - không kiểm tra expiry ở đây, để HTTP interceptor xử lý
        const storedUser = getProfileFromLS();
        if (storedUser) {
          setUser(storedUser);
        } else {
          // Tạo user object tạm thời từ token
          try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            const dummyUser: User = {
              id: payload.jti || "temp-id",
              email: payload.email || "user@example.com",
              name: payload.email?.split("@")[0] || "User",
              // Thêm các fields khác nếu cần
            } as User;
            
            setProfileToLS(dummyUser);
            setUser(dummyUser);
          } catch (error) {
            console.error("Error parsing token:", error);
            clearLS();
            setUser(null);
          }
        }
      } else {
        setUser(null);
      }
    } catch (error) {
      clearLS();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAndSetUser();
    
    // Listen for localStorage clear events (khi refresh token fail)
    const handleClearLS = () => {
      console.log("LocalStorage cleared, logging out user");
      setUser(null);
    };
    
    LocalStorageEventTarget.addEventListener("clearLS", handleClearLS);
    
    return () => {
      LocalStorageEventTarget.removeEventListener("clearLS", handleClearLS);
    };
  }, []);

  const setIsAuthenticated = (value: boolean) => {
    if (value) {
      // Khi login thành công, gọi checkAndSetUser để kiểm tra token
      setTimeout(() => {
        checkAndSetUser();
      }, 100); // Delay nhỏ để đảm bảo token đã được lưu
    } else {
      setUser(null);
      clearLS();
    }
  };

  const logout = async () => {
      setUser(null);
      clearLS();
  };

  return (
    <AuthContext.Provider
      value={{ user, setIsAuthenticated, logout, isLoading, checkAndSetUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

