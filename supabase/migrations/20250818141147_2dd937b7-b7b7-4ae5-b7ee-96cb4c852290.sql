-- Harden profiles table RLS to prevent disclosure of all emails
-- 1) Drop any broad SELECT policies except the two intended ones
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND cmd = 'SELECT'
      AND policyname NOT IN (
        'Users can view their own profile',
        'Admins can view all profiles'
      )
  LOOP
    EXECUTE format('DROP POLICY %I ON public.profiles', r.policyname);
  END LOOP;
END $$;

-- 2) Ensure the intended SELECT policies exist and are scoped to authenticated role
-- Users can view their own profile
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles'
      AND policyname = 'Users can view their own profile'
  ) THEN
    ALTER POLICY "Users can view their own profile"
    ON public.profiles
    TO authenticated
    USING (auth.uid() = user_id);
  ELSE
    CREATE POLICY "Users can view their own profile"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- Admins can view all profiles
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles'
      AND policyname = 'Admins can view all profiles'
  ) THEN
    ALTER POLICY "Admins can view all profiles"
    ON public.profiles
    TO authenticated
    USING (is_admin());
  ELSE
    CREATE POLICY "Admins can view all profiles"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (is_admin());
  END IF;
END $$;

-- Note: UPDATE policy for users' own profile remains as-is; no broad UPDATE/DELETE policies are added.