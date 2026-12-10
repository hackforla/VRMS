// Key authorization methods are imported from shared utils
// which is used by both frontend and backend to ensure consistent authorization logic across the app
import {
  hasAnyRole as checkHasAnyRole,
  hasMinimumRole as checkHasMinimumRole,
  hasRole as checkHasRole,
  isAdmin as checkIsAdmin,
  isProjectManager as checkIsProjectManager,
  isSuperAdmin as checkIsSuperAdmin,
} from '@shared/authorizationUtils';
import type { Role } from '@shared/roles';
import type { UserPayload } from '@shared/types';
import posthog from 'posthog-js';
import { createContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useHistory } from 'react-router-dom';
import * as authApi from '../api/auth';
import { REACT_APP_CUSTOM_REQUEST_HEADER as headerToSend } from '../utils/globalSettings';

// Shape of the body /api/auth/refresh-access-token sends; tokens stay in
// HttpOnly cookies, so only the user and the expiry reach the client.
export interface AuthState {
  user: UserPayload;
  expiresAt: number;
}

export interface AuthContextValue {
  // undefined until the first refresh answers, null when there is no session.
  auth: AuthState | null | undefined;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
  loggedIn: () => boolean;
  hasRole: (role: Role) => boolean;
  hasAnyRole: (...roles: Role[]) => boolean;
  hasMinimumRole: (minimumRole: Role) => boolean;
  isSuperAdmin: () => boolean;
  isAdmin: () => boolean;
  isProjectManager: () => boolean;
  getLoginRedirect: () => string;
}

// No default: useAuth reads this outside a provider only by mistake.
export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [auth, setAuth] = useState<AuthState | null | undefined>();
  const history = useHistory();

  // On mount, check if user has valid session (HttpOnly cookies)
  useEffect(() => {
    refreshAuth();
  }, []);

  // Auto-refresh access token before it expires
  useEffect(() => {
    if (!auth?.user || !auth?.expiresAt) return;

    const expirationTime = auth.expiresAt;
    const timeUntilExpiry = expirationTime - Date.now();

    // If token already expired or expires in less than 1 minute, refresh immediately
    if (timeUntilExpiry <= 60000) {
      refreshAuth();
      return;
    }

    // Set timeout to refresh 1 minute before expiry
    const timeout = setTimeout(() => {
      console.log('Auto-refreshing access token...');
      refreshAuth();
    }, timeUntilExpiry - 60000);

    return () => clearTimeout(timeout);
  }, [auth?.expiresAt, auth?.user]);

  const refreshAuth = async (): Promise<void> => {
    const request: RequestInit = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-customrequired-header': headerToSend,
      },
      credentials: 'include', // Send HttpOnly cookies (access + refresh tokens)
    };

    try {
      const response = await fetch('/api/auth/refresh-access-token', request);

      if (response.status !== 200) {
        // No valid session - clear auth state
        setAuth(null);
        return;
      }

      const data: AuthState = await response.json();

      // Store user data and expiry time (tokens are in HttpOnly cookies)
      // Backend should return: { user, expiresAt: timestamp }
      setAuth(data);
    } catch (error) {
      console.error('refreshAuth error:', error);
      setAuth(null);
    }
  };

  const logout = async (): Promise<void> => {
    const res = await authApi.fetchLogout();

    if (!res.ok) {
      throw new Error(res.statusText);
    }

    history.push('/');
    setAuth(null);
  };

  // Returns true if user is logged in (auth state has a user object)
  const loggedIn = () => !!auth?.user;

  // Wrapper methods that use current auth state
  const hasRole = (role: Role) => {
    return checkHasRole(auth?.user, role);
  };

  const hasAnyRole = (...roles: Role[]) => {
    return checkHasAnyRole(auth?.user, ...roles);
  };

  const hasMinimumRole = (minimumRole: Role) => {
    return checkHasMinimumRole(auth?.user, minimumRole);
  };

  const isSuperAdmin = () => {
    return checkIsSuperAdmin(auth?.user);
  };

  // Checks if user is Admin, SuperAdmin
  const isAdmin = () => {
    return checkIsAdmin(auth?.user);
  };

  // Checks if user is Project Manager
  const isProjectManager = () => {
    return checkIsProjectManager(auth?.user);
  };

  const getLoginRedirect = () => {
    if (!auth?.user) return '/';

    // For now, all authenticated users go to /welcome
    // Future: Could redirect based on role
    // if (isSuperAdmin()) return '/admin';
    // if (isAdmin()) return '/admin';
    // if (isProjectManager()) return '/projects';
    return '/welcome';
  };

  return (
    <AuthContext.Provider
      value={{
        auth,
        refreshAuth,
        logout,
        loggedIn,
        hasRole,
        hasAnyRole,
        hasMinimumRole,
        isSuperAdmin,
        isAdmin,
        isProjectManager,
        getLoginRedirect,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

const fetchAuth = async () => {
  const request = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-customrequired-header': headerToSend,
    },
  };

  try {
    const response = await fetch('/api/auth/me', request);
    if (response.status !== 200) return { user: null, isAdmin: false, isError: true };

    const user: UserPayload = await response.json();

    posthog.identify(user._id, {
      email: user.email,
      name: `${user.name?.firstName} ${user.name?.lastName}`,
    });

    return {
      user,
      isAdmin: user.accessLevel === 'admin' || user.accessLevel === 'superadmin',
      isError: false,
    };
  } catch (error) {
    // this should never be hit...
    console.error('fetchAuth - error', error);
  }
};
