// ============================================================================
// Auth Context — Authentication State Management
// ============================================================================
// Supports both Supabase auth and local-only mode.
// When Supabase is not configured, automatically creates a local user session.

'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { AuthState } from '@/types/api';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { LOCAL_USER_ID, LOCAL_USER_EMAIL } from '@/lib/constants';
import { getDataService } from '@/lib/services/data-service-factory';

interface AuthContextValue {
  auth: AuthState;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    status: 'loading',
    userId: null,
    email: null,
    error: null,
  });

  // Initialize auth state
  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!isSupabaseConfigured()) {
        // Local mode: auto-create user session
        const service = getDataService();
        try {
          let profile = await service.getProfile(LOCAL_USER_ID);
          if (!profile) {
            profile = await service.createProfile(LOCAL_USER_ID, 'Habit Hero');
          }
        } catch {
          // Profile creation errors are non-fatal in local mode
        }

        if (!cancelled) {
          setAuth({
            status: 'authenticated',
            userId: LOCAL_USER_ID,
            email: LOCAL_USER_EMAIL,
            error: null,
          });
        }
        return;
      }

      // Supabase mode: check existing session
      const client = getSupabaseClient();
      if (!client) {
        if (!cancelled) {
          setAuth({
            status: 'unauthenticated',
            userId: null,
            email: null,
            error: null,
          });
        }
        return;
      }

      try {
        const { data: { session }, error } = await client.auth.getSession();

        if (error) {
          if (!cancelled) {
            setAuth({
              status: 'error',
              userId: null,
              email: null,
              error: { message: error.message, code: 'AUTH_ERROR', status: 500 },
            });
          }
          return;
        }

        if (session?.user) {
          if (!cancelled) {
            setAuth({
              status: 'authenticated',
              userId: session.user.id,
              email: session.user.email ?? null,
              error: null,
            });
          }
        } else {
          if (!cancelled) {
            setAuth({
              status: 'unauthenticated',
              userId: null,
              email: null,
              error: null,
            });
          }
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Authentication failed';
          setAuth({
            status: 'error',
            userId: null,
            email: null,
            error: { message, code: 'AUTH_ERROR', status: 500 },
          });
        }
      }
    }

    init();
    
    let unsubscribe = () => {};

    // Listen for auth state changes if Supabase is configured
    const client = getSupabaseClient();
    if (client) {
      const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
        if (cancelled) return;

        if (session?.user) {
          setAuth({
            status: 'authenticated',
            userId: session.user.id,
            email: session.user.email ?? null,
            error: null,
          });
        } else {
          setAuth({
            status: 'unauthenticated',
            userId: null,
            email: null,
            error: null,
          });
        }
      });
      unsubscribe = () => subscription.unsubscribe();
    }

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase is not configured');

    setAuth((prev) => ({ ...prev, status: 'loading' }));

    const { data, error } = await client.auth.signInWithPassword({ email, password });

    if (error) {
      setAuth({
        status: 'unauthenticated',
        userId: null,
        email: null,
        error: { message: error.message, code: 'SIGN_IN_ERROR', status: 401 },
      });
      throw error;
    }

    if (data.user) {
      setAuth({
        status: 'authenticated',
        userId: data.user.id,
        email: data.user.email ?? null,
        error: null,
      });
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase is not configured');

    setAuth((prev) => ({ ...prev, status: 'loading' }));

    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
      },
    });

    if (error) {
      setAuth({
        status: 'unauthenticated',
        userId: null,
        email: null,
        error: { message: error.message, code: 'SIGN_UP_ERROR', status: 400 },
      });
      throw error;
    }

    if (data.user && data.session) {
      // User created AND session is active (email confirmation disabled)
      setAuth({
        status: 'authenticated',
        userId: data.user.id,
        email: data.user.email ?? null,
        error: null,
      });
    } else if (data.user && !data.session) {
      // Email confirmation required — user exists but cannot act yet
      setAuth({
        status: 'unauthenticated',
        userId: null,
        email: null,
        error: null,
      });
      throw new Error('Account created! Please check your email and click the confirmation link before signing in.');
    }
  }, []);
  const signInWithGoogle = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase is not configured');

    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}`,
      }
    });

    if (error) {
      setAuth({
        status: 'error',
        userId: null,
        email: null,
        error: { message: error.message, code: 'SIGN_IN_ERROR', status: 401 },
      });
      throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
    setAuth({
      status: 'unauthenticated',
      userId: null,
      email: null,
      error: null,
    });
  }, []);

  return (
    <AuthContext.Provider value={{ auth, signIn, signUp, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
