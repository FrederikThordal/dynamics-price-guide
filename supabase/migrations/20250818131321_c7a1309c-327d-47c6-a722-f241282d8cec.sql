-- Create packages table
CREATE TABLE public.packages (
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

-- Create features table
CREATE TABLE public.features (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  feature_id TEXT NOT NULL,
  name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit TEXT NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('month', 'year', 'one-time', 'none')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create complexity_factors table
CREATE TABLE public.complexity_factors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  scale INTEGER NOT NULL,
  weight DECIMAL(3,2) NOT NULL,
  description TEXT NOT NULL,
  labels JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create settings table
CREATE TABLE public.settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  currency_code TEXT NOT NULL DEFAULT 'USD',
  currency_symbol TEXT NOT NULL DEFAULT '$',
  currency_name TEXT NOT NULL DEFAULT 'US Dollar',
  yearly_discount INTEGER NOT NULL DEFAULT 10,
  min_complexity_impact INTEGER NOT NULL DEFAULT 0,
  max_complexity_impact INTEGER NOT NULL DEFAULT 50,
  company_name TEXT NOT NULL DEFAULT 'Dynamics Solutions',
  pdf_footer TEXT NOT NULL DEFAULT '© 2024 Dynamics Solutions. All rights reserved.',
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complexity_factors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Create policies for packages
CREATE POLICY "Anyone can view packages" ON public.packages FOR SELECT USING (true);
CREATE POLICY "Anyone can create packages" ON public.packages FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update packages" ON public.packages FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete packages" ON public.packages FOR DELETE USING (true);

-- Create policies for features
CREATE POLICY "Anyone can view features" ON public.features FOR SELECT USING (true);
CREATE POLICY "Anyone can create features" ON public.features FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update features" ON public.features FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete features" ON public.features FOR DELETE USING (true);

-- Create policies for complexity_factors
CREATE POLICY "Anyone can view complexity factors" ON public.complexity_factors FOR SELECT USING (true);
CREATE POLICY "Anyone can create complexity factors" ON public.complexity_factors FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update complexity factors" ON public.complexity_factors FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete complexity factors" ON public.complexity_factors FOR DELETE USING (true);

-- Create policies for settings
CREATE POLICY "Anyone can view settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Anyone can create settings" ON public.settings FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update settings" ON public.settings FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete settings" ON public.settings FOR DELETE USING (true);

-- Create triggers for updated_at
CREATE TRIGGER update_packages_updated_at
  BEFORE UPDATE ON public.packages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_features_updated_at
  BEFORE UPDATE ON public.features
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_complexity_factors_updated_at
  BEFORE UPDATE ON public.complexity_factors
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON public.settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert seed data
INSERT INTO public.packages (id, name, recommended, min_monthly_fee, price_per_100, price_per_500, price_per_10k, status) VALUES
('basic', 'Basic', false, 13500, 2500, 10000, 150000, 'active'),
('premium', 'Premium', true, 32650, 5000, 20000, 300000, 'active'),
('enterprise', 'Enterprise', false, 75048, 9000, 36000, 520000, 'active');

INSERT INTO public.features (package_id, feature_id, name, quantity, unit, period) VALUES
('basic', 'support-basic', 'Solution Support', 5, 'tickets', 'month'),
('basic', 'releases-basic', 'Releases', 2, 'releases', 'year'),
('basic', 'workshop-basic', 'Workshop', 1, 'workshop', 'year'),
('premium', 'support-premium', 'Solution Support', 10, 'tickets', 'month'),
('premium', 'change-guidance-premium', 'Change Guidance', 3, 'blocks', 'month'),
('premium', 'release-assessments-premium', 'Release Assessments', 1, 'assessment', 'year'),
('premium', 'releases-premium', 'Releases', 2, 'releases', 'year'),
('premium', 'workshop-premium', 'Workshop', 1, 'workshop', 'year'),
('enterprise', 'support-enterprise', 'Solution Support', 20, 'tickets', 'month'),
('enterprise', 'change-guidance-enterprise', 'Change Guidance', 5, 'blocks', 'month'),
('enterprise', 'release-assessments-enterprise', 'Release Assessments', 2, 'assessments', 'year'),
('enterprise', 'releases-enterprise', 'Releases', 2, 'releases', 'year'),
('enterprise', 'workshop-enterprise', 'Workshop', 1, 'workshop', 'year'),
('enterprise', 'uptime-monitoring', 'Uptime Monitoring', 5, 'jobs', 'none'),
('enterprise', 'license-optimization', 'License Optimization', 30, 'processes', 'none'),
('enterprise', 'automated-testing', 'Automated Testing', 1, 'included', 'none');

INSERT INTO public.complexity_factors (id, name, scale, weight, description, labels) VALUES
('timezones', 'Timezones', 5, 0.15, 'Number of timezones your organization operates across', '["Single timezone", "2 timezones", "3 timezones", "4 timezones", "5+ timezones"]'),
('operating-hours', 'Operating Hours', 4, 0.1, 'Business hours coverage requirements', '["Standard (8-5)", "Extended (7-7)", "Extended+ (6-8)", "24/7 Operations"]'),
('entities', 'Business Entities', 5, 0.2, 'Number of separate business entities or subsidiaries', '["1 entity", "2-3 entities", "4-6 entities", "7-10 entities", "10+ entities"]'),
('integrations', 'System Integrations', 5, 0.25, 'Number of external systems integrated with Dynamics 365', '["0-2 systems", "3-5 systems", "6-10 systems", "11-15 systems", "15+ systems"]'),
('projects', 'Active Projects', 4, 0.15, 'Number of concurrent implementation/upgrade projects', '["1-2 projects", "3-4 projects", "5-7 projects", "8+ projects"]'),
('maturity', 'Digital Maturity', 5, 0.15, 'Organization''s digital transformation maturity level', '["Beginning", "Developing", "Defined", "Managed", "Optimized"]');

INSERT INTO public.settings (currency_code, currency_symbol, currency_name, yearly_discount, min_complexity_impact, max_complexity_impact, company_name, pdf_footer) VALUES
('USD', '$', 'US Dollar', 10, 0, 50, 'Dynamics Solutions', '© 2024 Dynamics Solutions. All rights reserved.');