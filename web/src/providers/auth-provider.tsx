'use client';

import { useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { registerApiAuthHooks } from '@/lib/api-client';
import { LoginFormValues } from '@/lib/auth-schemas';
import { authService } from '@/services/auth.service';
import { AuthUser } from '@/types/auth';

export interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (values: LoginFormValues) => Promise<AuthUser>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  refreshSession: () => Promise<string | null>;
  setUser: (user: AuthUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PUBLIC_AUTH_PATHS = ['/login', '/forgot-password', '/reset-password'];

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const accessTokenRef = useRef<string | null>(null);
  const inFlightRefreshRef = useRef<Promise<string | null> | null>(null);

  const updateAccessToken = useCallback((token: string | null) => {
    accessTokenRef.current = token;
    setAccessToken(token);
  }, []);

  const redirectToLoginWithNext = useCallback(() => {
    if (PUBLIC_AUTH_PATHS.some((p) => pathname.startsWith(p))) {
      return;
    }
    const qs = searchParams.toString();
    const fullPath = qs ? `${pathname}?${qs}` : pathname;
    router.replace(`/login?next=${encodeURIComponent(fullPath)}`);
  }, [pathname, router, searchParams]);

  const refreshSession = useCallback(async (): Promise<string | null> => {
    if (inFlightRefreshRef.current) {
      return inFlightRefreshRef.current;
    }

    const promise = (async () => {
      try {
        const data = await authService.refresh();
        updateAccessToken(data.accessToken);
        setUser(data.user);
        return data.accessToken;
      } catch {
        updateAccessToken(null);
        setUser(null);
        queryClient.clear();
        return null;
      } finally {
        inFlightRefreshRef.current = null;
      }
    })();

    inFlightRefreshRef.current = promise;
    return promise;
  }, [queryClient, updateAccessToken]);

  useEffect(() => {
    registerApiAuthHooks({
      getAccessToken: () => accessTokenRef.current,
      onUnauthorized: async () => {
        const nextToken = await refreshSession();
        if (!nextToken) {
          redirectToLoginWithNext();
        }
        return nextToken;
      },
    });
  }, [redirectToLoginWithNext, refreshSession]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await refreshSession();
      if (mounted) {
        setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshSession]);

  const login = useCallback(
    async (values: LoginFormValues): Promise<AuthUser> => {
      const data = await authService.login(values);
      updateAccessToken(data.accessToken);
      setUser(data.user);
      return data.user;
    },
    [updateAccessToken],
  );

  const logout = useCallback(async () => {
    await authService.logout(accessTokenRef.current);
    updateAccessToken(null);
    setUser(null);
    queryClient.clear();
    router.replace('/login');
  }, [queryClient, router, updateAccessToken]);

  const logoutAll = useCallback(async () => {
    await authService.logoutAll(accessTokenRef.current);
    updateAccessToken(null);
    setUser(null);
    queryClient.clear();
    router.replace('/login');
  }, [queryClient, router, updateAccessToken]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        isAuthenticated: Boolean(user && accessToken),
        login,
        logout,
        logoutAll,
        refreshSession,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
