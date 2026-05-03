import { useCallback, useState } from 'react';
import { useAuth } from './useAuth';

/**
 * useLogin hook
 * Mutation hook for login operation
 */
export const useLogin = () => {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      setError(null);

      try {
        await login(email, password);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Login failed';
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [login]
  );

  return {
    mutate,
    isLoading,
    error,
  };
};

/**
 * useSignup hook
 * Mutation hook for signup operation
 */
export const useSignup = () => {
  const { signup } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(
    async (email: string, password: string, fullName: string) => {
      setIsLoading(true);
      setError(null);

      try {
        await signup(email, password, fullName);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Signup failed';
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [signup]
  );

  return {
    mutate,
    isLoading,
    error,
  };
};

/**
 * useLogout hook
 * Mutation hook for logout operation
 */
export const useLogout = () => {
  const { logout } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await logout();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Logout failed';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  return {
    mutate,
    isLoading,
    error,
  };
};
