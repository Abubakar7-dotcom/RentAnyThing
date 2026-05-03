import React, { createContext, useCallback, useEffect, useState } from 'react';
import { AuthContextType, AuthResponse, LoginRequest, SignupRequest, User, ApiResponse } from '../types/auth';

/**
 * Create AuthContext
 */
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * AuthProvider component
 * Manages user authentication state and provides auth functions
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

  /**
   * Load user from localStorage on mount
   */
  useEffect(() => {
    const loadUserFromStorage = () => {
      try {
        const storedUser = localStorage.getItem('auth_user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (err) {
        console.error('Failed to load user from storage:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserFromStorage();
  }, []);

  /**
   * Save user to localStorage
   */
  const saveUserToStorage = useCallback((userData: User) => {
    localStorage.setItem('auth_user', JSON.stringify(userData));
  }, []);

  /**
   * Clear user from localStorage
   */
  const clearUserFromStorage = useCallback(() => {
    localStorage.removeItem('auth_user');
  }, []);

  /**
   * Login function
   */
  const login = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include', // Include cookies for session
          body: JSON.stringify({ email, password } as LoginRequest),
        });

        const data: ApiResponse<AuthResponse> = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error?.message || 'Login failed');
        }

        if (data.data?.user) {
          setUser(data.data.user);
          saveUserToStorage(data.data.user);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Login failed';
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [API_BASE_URL, saveUserToStorage]
  );

  /**
   * Signup function
   */
  const signup = useCallback(
    async (email: string, password: string, fullName: string) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include', // Include cookies for session
          body: JSON.stringify({ email, password, fullName } as SignupRequest),
        });

        const data: ApiResponse<AuthResponse> = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error?.message || 'Signup failed');
        }

        if (data.data?.user) {
          setUser(data.data.user);
          saveUserToStorage(data.data.user);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Signup failed';
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [API_BASE_URL, saveUserToStorage]
  );

  /**
   * Logout function
   */
  const logout = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session
      });

      const data: ApiResponse<unknown> = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error?.message || 'Logout failed');
      }

      setUser(null);
      clearUserFromStorage();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Logout failed';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [API_BASE_URL, clearUserFromStorage]);

  /**
   * Update profile function
   */
  const updateProfile = useCallback(
    async (data: Partial<User>) => {
      setIsLoading(true);
      setError(null);

      try {
        // This endpoint will be implemented in Phase 2
        // For now, just update local state
        if (user) {
          const updatedUser = { ...user, ...data };
          setUser(updatedUser);
          saveUserToStorage(updatedUser);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Profile update failed';
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user, saveUserToStorage]
  );

  /**
   * Clear error function
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: user !== null,
    isLoading,
    error,
    login,
    signup,
    logout,
    updateProfile,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
