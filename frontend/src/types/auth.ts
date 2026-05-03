/**
 * User role types
 */
export type UserRole = 'GUEST' | 'USER' | 'ADMIN';

/**
 * User data structure
 */
export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  profilePictureUrl?: string;
}

/**
 * Auth context state
 */
export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  clearError: () => void;
}

/**
 * Login request payload
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Signup request payload
 */
export interface SignupRequest {
  email: string;
  password: string;
  fullName: string;
}

/**
 * API response structure
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  message?: string;
}

/**
 * Auth API response
 */
export interface AuthResponse {
  user: User;
  message: string;
}
