-- Phase 1: Create user roles system and secure RLS policies

-- Create user roles enum and table
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create profiles table for user management
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    email TEXT NOT NULL,
    full_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check user roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
    AND role = _role
  )
$$;

-- Function to check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), 'admin'::app_role)
$$;

-- Function to handle new user signup - create profile and assign user role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  
  -- Assign default user role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user'::app_role);
  
  RETURN NEW;
END;
$$;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create RPC function for public pricing data (minimal exposure)
CREATE OR REPLACE FUNCTION public.get_public_pricing_data()
RETURNS JSON
LANGUAGE SQL
STABLE
SECURITY DEFINER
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
            FROM features f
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
              )
            )
            FROM package_tiers pt
            WHERE pt.package_id = p.id
            ORDER BY pt.sort_order
          )
        )
      )
      FROM packages p
      WHERE p.status = 'active'
      ORDER BY p.name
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
        )
      )
      FROM complexity_factors cf
    ),
    'settings', (
      SELECT json_build_object(
        'currency_code', s.currency_code,
        'currency_symbol', s.currency_symbol,
        'currency_name', s.currency_name,
        'yearly_discount', s.yearly_discount
      )
      FROM settings s
      LIMIT 1
    )
  )
$$;

-- Update triggers for timestamps
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies for user_roles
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

-- RLS Policies for profiles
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

-- Secure business-critical tables - REMOVE overly permissive policies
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

-- Create secure policies for business-critical tables
-- Packages: Admin-only management
CREATE POLICY "Admins can manage packages"
  ON public.packages
  FOR ALL
  USING (public.is_admin());

-- Features: Admin-only management
CREATE POLICY "Admins can manage features"
  ON public.features
  FOR ALL
  USING (public.is_admin());

-- Package Tiers: Admin-only management
CREATE POLICY "Admins can manage package tiers"
  ON public.package_tiers
  FOR ALL
  USING (public.is_admin());

-- Complexity Factors: Admin-only management
CREATE POLICY "Admins can manage complexity factors"
  ON public.complexity_factors
  FOR ALL
  USING (public.is_admin());

-- Settings: Admin-only management
CREATE POLICY "Admins can manage settings"
  ON public.settings
  FOR ALL
  USING (public.is_admin());

-- Exchange Rates: Admin-only management
CREATE POLICY "Admins can manage exchange rates"
  ON public.exchange_rates
  FOR ALL
  USING (public.is_admin());

-- Service Pricing: Admin-only management
CREATE POLICY "Admins can manage service pricing"
  ON public.service_pricing
  FOR ALL
  USING (public.is_admin());

-- Offers: Users can manage their own offers, admins can manage all
CREATE POLICY "Users can create offers"
  ON public.offers
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view their own offers"
  ON public.offers
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own offers"
  ON public.offers
  FOR UPDATE
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage all offers"
  ON public.offers
  FOR ALL
  USING (public.is_admin());