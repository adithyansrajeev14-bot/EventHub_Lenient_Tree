import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  apiClient,
  DEMO_TOKEN_STORAGE_KEY,
  setUnauthorizedHandler,
} from '../api/client.js';
import { mapApiProfileToUser, updateStudent } from '../api/eventsApi';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';
import type { AcademicYear, Department, UserProfile, UserRole } from '../lib/types';

interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  registerNo: string;
  department: Exclude<Department, 'All'>;
  year: AcademicYear;
  phone?: string;
}

interface AuthContextValue {
  session: Session | null;
  user: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: RegisterPayload) => Promise<{ needsEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
  updateLocalUser: (updated: UserProfile) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const response = await apiClient.get('/auth/me');
      const raw = response.data?.data;
      if (!raw) return null;
      const mapped = mapApiProfileToUser(raw);
      setUser(mapped);
      return mapped;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSession(null);
      setUser(null);
    });
  }, []);

  useEffect(() => {
    if (!supabase) {
      const hasDemoToken =
        typeof window !== 'undefined' &&
        Boolean(window.localStorage.getItem(DEMO_TOKEN_STORAGE_KEY));
      if (hasDemoToken) {
        loadProfile().finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(async ({ data: { session: initialSession } }) => {
        if (!active) return;
        setSession(initialSession);
        if (initialSession?.access_token) {
          await loadProfile();
        } else {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (nextSession?.access_token) {
        await loadProfile();
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = async (email: string, password: string): Promise<UserProfile> => {
    if (!supabase) {
      const response = await apiClient.post('/auth/demo-login', {
        email: email.trim(),
        password,
      });
      const { token, user: rawUser } = response.data?.data || {};
      if (!token || !rawUser) {
        throw new Error('Invalid email or password.');
      }
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(DEMO_TOKEN_STORAGE_KEY, token);
      }
      const mapped = mapApiProfileToUser(rawUser);
      setUser(mapped);
      return mapped;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.session) {
      throw new Error(error?.message || 'Invalid email or password.');
    }

    setSession(data.session);
    const profile = await loadProfile();
    if (!profile) {
      throw new Error('Signed in, but could not load your EventHub profile.');
    }
    return profile;
  };

  const register = async (
    payload: RegisterPayload
  ): Promise<{ needsEmailConfirmation: boolean }> => {
    const yearMap: Record<AcademicYear, number> = {
      '1st Year': 1,
      '2nd Year': 2,
      '3rd Year': 3,
      '4th Year': 4,
    };

    if (!supabase) {
      const response = await apiClient.post('/auth/demo-register', {
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        password: payload.password,
        registerNumber: payload.registerNo.trim().toUpperCase(),
        department: payload.department,
        year: yearMap[payload.year] ?? 1,
        phone: payload.phone?.trim() || undefined,
      });
      const { token, user: rawUser } = response.data?.data || {};
      if (!token || !rawUser) {
        throw new Error('Could not create account.');
      }
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(DEMO_TOKEN_STORAGE_KEY, token);
      }
      setUser(mapApiProfileToUser(rawUser));
      return { needsEmailConfirmation: false };
    }

    const basePath = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
    const emailRedirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}${basePath}/login` : undefined;

    const { data, error } = await supabase.auth.signUp({
      email: payload.email.trim(),
      password: payload.password,
      options: {
        emailRedirectTo,
        data: {
          full_name: payload.fullName.trim(),
          register_number: payload.registerNo.trim().toUpperCase(),
          department: payload.department,
          year: yearMap[payload.year] ?? 1,
          phone: payload.phone?.trim() || undefined,
        },
      },
    });

    if (error || !data.user) {
      throw new Error(error?.message || 'Could not create account.');
    }

    if (!data.session) {
      return { needsEmailConfirmation: true };
    }

    setSession(data.session);
    // Initialize profile via /api/auth/me then update register_no, department, year via PUT /api/students/:id
    await loadProfile();
    await updateStudent(data.user.id, {
      name: payload.fullName.trim(),
      registerNumber: payload.registerNo.trim().toUpperCase(),
      department: payload.department,
      year: payload.year,
      phone: payload.phone?.trim() || undefined,
    });
    await loadProfile();
    return { needsEmailConfirmation: false };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    } else if (typeof window !== 'undefined') {
      window.localStorage.removeItem(DEMO_TOKEN_STORAGE_KEY);
    }
    setSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        role: user?.role ?? null,
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
        register,
        signOut,
        refreshProfile: loadProfile,
        updateLocalUser: setUser,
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
