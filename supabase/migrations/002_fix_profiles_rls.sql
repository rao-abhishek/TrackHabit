-- ============================================================================
-- Migration 002: Fix profiles RLS — Add INSERT policy
-- ============================================================================
-- The initial schema was missing an INSERT policy on profiles.
-- The DB trigger (handle_new_user) creates profiles automatically on signup,
-- but if it fails or runs late, the app calls createProfile() as a fallback.
-- Without this INSERT policy, that fallback is blocked by RLS.
-- ============================================================================

-- Allow users to insert their own profile row
-- (matches what handle_new_user trigger does, and what the app fallback does)
CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = user_id);
