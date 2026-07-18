// ============================================================================
// Supabase Client — Browser Singleton
// ============================================================================
// Creates a Supabase client only when valid env vars are present.
// Returns null if credentials are missing, signaling the app to
// fall back to the localStorage data service.

import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseInstance: SupabaseClient | null = null;
let initialized = false;

/**
 * Returns the Supabase client singleton, or null if env vars are missing.
 * This function is safe to call during SSR (returns null on server).
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (initialized) return supabaseInstance;

  initialized = true;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Support both old name (ANON_KEY) and new Supabase dashboard name (PUBLISHABLE_KEY)
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anonKey || url.trim() === '' || anonKey.trim() === '') {
    supabaseInstance = null;
    return null;
  }

  // Validate URL format
  try {
    new URL(url);
  } catch {
    console.warn('[TrackHabit] Invalid NEXT_PUBLIC_SUPABASE_URL format. Falling back to localStorage.');
    supabaseInstance = null;
    return null;
  }

  supabaseInstance = createClient(url, anonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });

  return supabaseInstance;
}

/**
 * Returns true if Supabase credentials are configured.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return Boolean(url && anonKey && url.trim() !== '' && anonKey.trim() !== '');
}
