-- Remove auth dependencies and open access policies

DO $$ BEGIN
  DROP POLICY IF EXISTS "Admins can manage packages" ON public.packages;
  DROP POLICY IF EXISTS "Admins can manage features" ON public.features;
  DROP POLICY IF EXISTS "Admins can manage package tiers" ON public.package_tiers;
  DROP POLICY IF EXISTS "Admins can manage complexity factors" ON public.complexity_factors;
  DROP POLICY IF EXISTS "Admins can manage settings" ON public.settings;
  DROP POLICY IF EXISTS "Admins can manage exchange rates" ON public.exchange_rates;
EXCEPTION WHEN undefined_table THEN NULL; END $$;

DO $$ BEGIN
  DROP POLICY IF EXISTS "Admins can manage service pricing" ON public.service_pricing;
  DROP POLICY IF EXISTS "Admins can manage offers" ON public.offers;
EXCEPTION WHEN undefined_table THEN NULL; END $$;

CREATE POLICY IF NOT EXISTS "Anyone can view packages"
  ON public.packages FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can create packages"
  ON public.packages FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Anyone can update packages"
  ON public.packages FOR UPDATE USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can delete packages"
  ON public.packages FOR DELETE USING (true);

CREATE POLICY IF NOT EXISTS "Anyone can view features"
  ON public.features FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can create features"
  ON public.features FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Anyone can update features"
  ON public.features FOR UPDATE USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can delete features"
  ON public.features FOR DELETE USING (true);

CREATE POLICY IF NOT EXISTS "Anyone can view package tiers"
  ON public.package_tiers FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can insert package tiers"
  ON public.package_tiers FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Anyone can update package tiers"
  ON public.package_tiers FOR UPDATE USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can delete package tiers"
  ON public.package_tiers FOR DELETE USING (true);

CREATE POLICY IF NOT EXISTS "Anyone can view complexity factors"
  ON public.complexity_factors FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can create complexity factors"
  ON public.complexity_factors FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Anyone can update complexity factors"
  ON public.complexity_factors FOR UPDATE USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can delete complexity factors"
  ON public.complexity_factors FOR DELETE USING (true);

CREATE POLICY IF NOT EXISTS "Anyone can view settings"
  ON public.settings FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can create settings"
  ON public.settings FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Anyone can update settings"
  ON public.settings FOR UPDATE USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can delete settings"
  ON public.settings FOR DELETE USING (true);

CREATE POLICY IF NOT EXISTS "Anyone can view exchange rates"
  ON public.exchange_rates FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can create exchange rates"
  ON public.exchange_rates FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Anyone can update exchange rates"
  ON public.exchange_rates FOR UPDATE USING (true);
CREATE POLICY IF NOT EXISTS "Anyone can delete exchange rates"
  ON public.exchange_rates FOR DELETE USING (true);

DO $$ BEGIN
  DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
EXCEPTION WHEN undefined_table THEN NULL; END $$;

DROP FUNCTION IF EXISTS public.handle_new_user();
DROP TABLE IF EXISTS public.user_roles;
DROP TABLE IF EXISTS public.profiles;

DO $$ BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'app_role'
      AND typnamespace = 'public'::regnamespace
  ) THEN
    EXECUTE 'DROP FUNCTION IF EXISTS public.has_role(UUID, public.app_role)';
  END IF;
  EXECUTE 'DROP FUNCTION IF EXISTS public.is_admin()';
  EXECUTE 'DROP TYPE IF EXISTS public.app_role';
END $$;
