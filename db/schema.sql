-- Schema snapshot derived from db/migrations.
-- Use db/migrations for full DDL, policies, and triggers.

-- Core pricing tables
CREATE TABLE IF NOT EXISTS public.packages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  recommended BOOLEAN NOT NULL DEFAULT false,
  min_monthly_fee INTEGER NOT NULL,
  price_per_100 INTEGER NOT NULL,
  price_per_500 INTEGER NOT NULL,
  price_per_10k INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'hidden')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.features (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  feature_id TEXT NOT NULL,
  name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit TEXT NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('month', 'year', 'one-time', 'none')),
  is_dynamic BOOLEAN NOT NULL DEFAULT false,
  dynamic_formula TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.package_tiers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  min_users INTEGER,
  max_users INTEGER,
  step_size INTEGER NOT NULL,
  price_per_step INTEGER NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT min_lte_max CHECK (min_users IS NULL OR max_users IS NULL OR min_users <= max_users)
);

CREATE TABLE IF NOT EXISTS public.complexity_factors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  scale INTEGER NOT NULL,
  weight DECIMAL(3,2) NOT NULL,
  description TEXT NOT NULL,
  labels JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  currency_code TEXT NOT NULL DEFAULT 'USD',
  currency_symbol TEXT NOT NULL DEFAULT '$',
  currency_name TEXT NOT NULL DEFAULT 'US Dollar',
  yearly_discount INTEGER NOT NULL DEFAULT 10,
  min_complexity_impact INTEGER NOT NULL DEFAULT 0,
  max_complexity_impact INTEGER NOT NULL DEFAULT 50,
  company_name TEXT NOT NULL DEFAULT 'Dynamics Solutions',
  pdf_footer TEXT NOT NULL DEFAULT 'Ac 2024 Dynamics Solutions. All rights reserved.',
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.exchange_rates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  from_currency TEXT NOT NULL DEFAULT 'DKK',
  to_currency TEXT NOT NULL,
  rate DECIMAL(10,6) NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(from_currency, to_currency)
);

-- RPCs used by the app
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
                'notes', f.notes,
                'is_dynamic', COALESCE(f.is_dynamic, false),
                'dynamic_formula', f.dynamic_formula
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


