-- Create secure user roles system and lock down RLS policies

-- Create user roles enum and table
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    email TEXT NOT NULL,
    full_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create security definer functions for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(auth.uid(), 'admin'::app_role)
$$;

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user'::app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create RPC function for public pricing data (secure, minimal exposure)
CREATE OR REPLACE FUNCTION public.get_public_pricing_data()
RETURNS JSON
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT json_build_object(
    'packages', (
      SELECT json_agg(
        json_build_object(
          'id', p.id,
          'name', p.name,
          'price_per_100', p.price_per_100,
          'price_per_500', p.price_per_500,
          'price_per_10k', p.price_per_10k,
          'min_monthly_fee', p.min_monthly_fee,
          'recommended', p.recommended,
          'features', (
            SELECT json_agg(
              json_build_object(
                'feature_id', f.feature_id,
                'name', f.name,
                'quantity', f.quantity,
                'unit', f.unit,
                'period', f.period,
                'notes', f.notes
              )
            )
            FROM public.features f
            WHERE f.package_id = p.id
          ),
          'tiers', (
            SELECT json_agg(
              json_build_object(
                'min_users', pt.min_users,
                'max_users', pt.max_users,
                'step_size', pt.step_size,
                'price_per_step', pt.price_per_step,
                'sort_order', pt.sort_order
              ) ORDER BY pt.sort_order
            )
            FROM public.package_tiers pt
            WHERE pt.package_id = p.id
          )
        ) ORDER BY p.name
      )
      FROM public.packages p
      WHERE p.status = 'active'
    ),
    'complexity_factors', (
      SELECT json_agg(
        json_build_object(
          'id', cf.id,
          'name', cf.name,
          'description', cf.description,
          'scale', cf.scale,
          'weight', cf.weight,
          'labels', cf.labels
        ) ORDER BY cf.name
      )
      FROM public.complexity_factors cf
    ),
    'settings', (
      SELECT json_build_object(
        'currency_code', s.currency_code,
        'currency_symbol', s.currency_symbol,
        'currency_name', s.currency_name,
        'yearly_discount', s.yearly_discount,
        'min_complexity_impact', s.min_complexity_impact,
        'max_complexity_impact', s.max_complexity_impact
      )
      FROM public.settings s
      ORDER BY s.created_at ASC
      LIMIT 1
    ),
    'exchange_rates', (
      SELECT json_agg(
        json_build_object(
          'from_currency', er.from_currency,
          'to_currency', er.to_currency,
          'rate', er.rate,
          'last_updated', er.last_updated
        ) ORDER BY er.to_currency
      )
      FROM public.exchange_rates er
    )
  );
$$;

-- Grant execution permissions for RPC
GRANT EXECUTE ON FUNCTION public.get_public_pricing_data() TO anon, authenticated;

-- Add timestamp trigger for profiles
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies for user_roles table
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;

CREATE POLICY "Users can view their own roles"
  ON public.user_roles
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
  ON public.user_roles
  FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles
  FOR ALL
  USING (public.is_admin());

-- RLS Policies for profiles table
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles
  FOR SELECT
  USING (public.is_admin());

-- Remove all permissive "Anyone can..." policies from business-critical tables
DROP POLICY IF EXISTS "Anyone can view packages" ON public.packages;
DROP POLICY IF EXISTS "Anyone can create packages" ON public.packages;
DROP POLICY IF EXISTS "Anyone can update packages" ON public.packages;
DROP POLICY IF EXISTS "Anyone can delete packages" ON public.packages;

DROP POLICY IF EXISTS "Anyone can view features" ON public.features;
DROP POLICY IF EXISTS "Anyone can create features" ON public.features;
DROP POLICY IF EXISTS "Anyone can update features" ON public.features;
DROP POLICY IF EXISTS "Anyone can delete features" ON public.features;

DROP POLICY IF EXISTS "Anyone can view package tiers" ON public.package_tiers;
DROP POLICY IF EXISTS "Anyone can insert package tiers" ON public.package_tiers;
DROP POLICY IF EXISTS "Anyone can update package tiers" ON public.package_tiers;
DROP POLICY IF EXISTS "Anyone can delete package tiers" ON public.package_tiers;

DROP POLICY IF EXISTS "Anyone can view complexity factors" ON public.complexity_factors;
DROP POLICY IF EXISTS "Anyone can create complexity factors" ON public.complexity_factors;
DROP POLICY IF EXISTS "Anyone can update complexity factors" ON public.complexity_factors;
DROP POLICY IF EXISTS "Anyone can delete complexity factors" ON public.complexity_factors;

DROP POLICY IF EXISTS "Anyone can view settings" ON public.settings;
DROP POLICY IF EXISTS "Anyone can create settings" ON public.settings;
DROP POLICY IF EXISTS "Anyone can update settings" ON public.settings;
DROP POLICY IF EXISTS "Anyone can delete settings" ON public.settings;

DROP POLICY IF EXISTS "Anyone can view exchange rates" ON public.exchange_rates;
DROP POLICY IF EXISTS "Anyone can create exchange rates" ON public.exchange_rates;
DROP POLICY IF EXISTS "Anyone can update exchange rates" ON public.exchange_rates;
DROP POLICY IF EXISTS "Anyone can delete exchange rates" ON public.exchange_rates;

DROP POLICY IF EXISTS "Anyone can view service pricing" ON public.service_pricing;
DROP POLICY IF EXISTS "Anyone can create service pricing" ON public.service_pricing;
DROP POLICY IF EXISTS "Anyone can update service pricing" ON public.service_pricing;
DROP POLICY IF EXISTS "Anyone can delete service pricing" ON public.service_pricing;

DROP POLICY IF EXISTS "Anyone can view offers" ON public.offers;
DROP POLICY IF EXISTS "Anyone can create offers" ON public.offers;
DROP POLICY IF EXISTS "Anyone can update offers" ON public.offers;
DROP POLICY IF EXISTS "Anyone can delete offers" ON public.offers;

-- Create restrictive admin-only policies for business-critical tables
CREATE POLICY "Admins can manage packages"
  ON public.packages
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Admins can manage features"
  ON public.features
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Admins can manage package tiers"
  ON public.package_tiers
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Admins can manage complexity factors"
  ON public.complexity_factors
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Admins can manage settings"
  ON public.settings
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Admins can manage exchange rates"
  ON public.exchange_rates
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Admins can manage service pricing"
  ON public.service_pricing
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Admins can manage offers"
  ON public.offers
  FOR ALL
  USING (public.is_admin());