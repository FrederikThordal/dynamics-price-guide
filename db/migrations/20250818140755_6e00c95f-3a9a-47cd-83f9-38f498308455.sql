-- Read-only access policies for authenticated users to business configuration tables
-- Each block checks for an existing policy to avoid duplicates

-- Packages: allow reading only active packages
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'packages' 
      AND policyname = 'Authenticated users can read active packages'
  ) THEN
    CREATE POLICY "Authenticated users can read active packages"
    ON public.packages
    FOR SELECT
    TO authenticated
    USING (status = 'active');
  END IF;
END $$;

-- Features: allow read for authenticated users
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'features' 
      AND policyname = 'Authenticated users can read features'
  ) THEN
    CREATE POLICY "Authenticated users can read features"
    ON public.features
    FOR SELECT
    TO authenticated
    USING (true);
  END IF;
END $$;

-- Package tiers: allow read for authenticated users
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'package_tiers' 
      AND policyname = 'Authenticated users can read package tiers'
  ) THEN
    CREATE POLICY "Authenticated users can read package tiers"
    ON public.package_tiers
    FOR SELECT
    TO authenticated
    USING (true);
  END IF;
END $$;

-- Complexity factors: allow read for authenticated users
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'complexity_factors' 
      AND policyname = 'Authenticated users can read complexity factors'
  ) THEN
    CREATE POLICY "Authenticated users can read complexity factors"
    ON public.complexity_factors
    FOR SELECT
    TO authenticated
    USING (true);
  END IF;
END $$;

-- Settings: allow read for authenticated users
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'settings' 
      AND policyname = 'Authenticated users can read settings'
  ) THEN
    CREATE POLICY "Authenticated users can read settings"
    ON public.settings
    FOR SELECT
    TO authenticated
    USING (true);
  END IF;
END $$;

-- Exchange rates: allow read for authenticated users
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'exchange_rates' 
      AND policyname = 'Authenticated users can read exchange rates'
  ) THEN
    CREATE POLICY "Authenticated users can read exchange rates"
    ON public.exchange_rates
    FOR SELECT
    TO authenticated
    USING (true);
  END IF;
END $$;

-- Service pricing: allow read for authenticated users, only active services
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'service_pricing' 
      AND policyname = 'Authenticated users can read active service pricing'
  ) THEN
    CREATE POLICY "Authenticated users can read active service pricing"
    ON public.service_pricing
    FOR SELECT
    TO authenticated
    USING (is_active = true);
  END IF;
END $$;