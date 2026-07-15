-- ============================================================================
-- TrackHabit: Complete Supabase PostgreSQL Migration
-- ============================================================================
-- This migration creates all tables, indexes, constraints, and RLS policies
-- required for the gamified habit tracker application.
-- ============================================================================

-- --------------------------------------------------------------------------
-- 1. PROFILES TABLE
-- --------------------------------------------------------------------------
-- Linked to Supabase auth.users via user_id foreign key.
-- Stores gamification meta: total_points and streak_freezes.

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL DEFAULT 'Habit Hero',
    total_points INTEGER NOT NULL DEFAULT 0 CHECK (total_points >= 0),
    streak_freezes INTEGER NOT NULL DEFAULT 0 CHECK (streak_freezes >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT profiles_user_id_unique UNIQUE (user_id)
);

-- Index for fast profile lookup by authenticated user
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);

-- --------------------------------------------------------------------------
-- 2. HABITS TABLE
-- --------------------------------------------------------------------------
-- Stores habit configuration metadata per user.
-- frequency: 'daily' or 'weekly'
-- point_value: points awarded per completion
-- is_active: soft-delete flag for archiving habits

CREATE TABLE IF NOT EXISTS public.habits (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (char_length(name) >= 1 AND char_length(name) <= 100),
    frequency TEXT NOT NULL DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly')),
    point_value INTEGER NOT NULL DEFAULT 10 CHECK (point_value > 0 AND point_value <= 100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    color TEXT NOT NULL DEFAULT '#22c55e',
    icon TEXT NOT NULL DEFAULT '🎯',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Compound performance index for dashboard fetches:
-- Optimizes the primary query: SELECT * FROM habits WHERE user_id = ? AND is_active = true
CREATE INDEX IF NOT EXISTS idx_habits_user_active ON public.habits(user_id, is_active);

-- --------------------------------------------------------------------------
-- 3. HABIT_LOGS TABLE
-- --------------------------------------------------------------------------
-- Stores completion history with timezone-proof local date strings.
-- completed_date is stored as TEXT in YYYY-MM-DD format (user's local date).
-- The UNIQUE constraint on (user_id, habit_id, completed_date) physically
-- prevents duplicate log rows at the database level.

CREATE TABLE IF NOT EXISTS public.habit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
    completed_date TEXT NOT NULL CHECK (completed_date ~ '^\d{4}-\d{2}-\d{2}$'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT habit_logs_unique_entry UNIQUE (user_id, habit_id, completed_date)
);

-- Index for fast date-range queries (contribution grid, streak calculation)
CREATE INDEX IF NOT EXISTS idx_habit_logs_user_date ON public.habit_logs(user_id, completed_date);
-- Index for fast per-habit log lookups
CREATE INDEX IF NOT EXISTS idx_habit_logs_habit_date ON public.habit_logs(habit_id, completed_date);

-- --------------------------------------------------------------------------
-- 4. AUTO-UPDATE TIMESTAMPS TRIGGER
-- --------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_habits_updated_at
    BEFORE UPDATE ON public.habits
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------------
-- 5. AUTO-CREATE PROFILE ON SIGNUP TRIGGER
-- --------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, display_name)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'display_name', 'Habit Hero')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- --------------------------------------------------------------------------
-- 6. ROW-LEVEL SECURITY (RLS) POLICIES
-- --------------------------------------------------------------------------
-- Each user can only read/write their own data.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only access their own profile
CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Habits: users can only CRUD their own habits
CREATE POLICY "Users can view own habits"
    ON public.habits FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own habits"
    ON public.habits FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own habits"
    ON public.habits FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own habits"
    ON public.habits FOR DELETE
    USING (auth.uid() = user_id);

-- Habit Logs: users can only CRUD their own logs
CREATE POLICY "Users can view own habit logs"
    ON public.habit_logs FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own habit logs"
    ON public.habit_logs FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own habit logs"
    ON public.habit_logs FOR DELETE
    USING (auth.uid() = user_id);
