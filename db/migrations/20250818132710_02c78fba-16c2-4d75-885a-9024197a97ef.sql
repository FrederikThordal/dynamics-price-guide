-- Create table for package tier pricing rules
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

-- Enable RLS and permissive policies (same openness as other tables for now)
ALTER TABLE public.package_tiers ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "Anyone can view package tiers" ON public.package_tiers FOR SELECT USING (true);
  CREATE POLICY "Anyone can insert package tiers" ON public.package_tiers FOR INSERT WITH CHECK (true);
  CREATE POLICY "Anyone can update package tiers" ON public.package_tiers FOR UPDATE USING (true);
  CREATE POLICY "Anyone can delete package tiers" ON public.package_tiers FOR DELETE USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Trigger for updated_at
DO $$ BEGIN
  CREATE TRIGGER update_package_tiers_updated_at
    BEFORE UPDATE ON public.package_tiers
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Seed tiers from existing package flat pricing (only if no tiers exist yet)
INSERT INTO public.package_tiers (package_id, min_users, max_users, step_size, price_per_step, sort_order)
SELECT p.id, NULL::INTEGER, 1000, 100, p.price_per_100, 1 FROM public.packages p
ON CONFLICT DO NOTHING;

INSERT INTO public.package_tiers (package_id, min_users, max_users, step_size, price_per_step, sort_order)
SELECT p.id, 1001, 10000, 500, p.price_per_500, 2 FROM public.packages p
ON CONFLICT DO NOTHING;

INSERT INTO public.package_tiers (package_id, min_users, max_users, step_size, price_per_step, sort_order)
SELECT p.id, 10001, NULL::INTEGER, 10000, p.price_per_10k, 3 FROM public.packages p
ON CONFLICT DO NOTHING;