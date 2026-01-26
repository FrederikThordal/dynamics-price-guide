import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

export type DbClient = SupabaseClient<Database>;

export type DbPackage = {
  id: string;
  name: string;
  recommended: boolean;
  min_monthly_fee: number;
  price_per_100: number;
  price_per_500: number;
  price_per_10k: number;
  status: 'active' | 'hidden';
};

export type DbFeature = {
  id: string;
  package_id: string;
  feature_id: string;
  name: string;
  quantity: number;
  unit: string;
  period: 'month' | 'year' | 'one-time' | 'none';
  notes?: string | null;
  is_dynamic?: boolean | null;
  dynamic_formula?: string | null;
};

export type DbPackageTier = {
  id: string;
  package_id: string;
  min_users: number | null;
  max_users: number | null;
  step_size: number;
  price_per_step: number;
  sort_order: number;
};

export type DbComplexityFactor = {
  id: string;
  name: string;
  scale: number;
  weight: number;
  description: string;
  labels: string[];
};

export type DbSettings = {
  id: string;
  currency_code: string;
  currency_symbol: string;
  currency_name: string;
  yearly_discount: number;
  min_complexity_impact: number;
  max_complexity_impact: number;
  company_name: string;
  pdf_footer: string;
  logo_url?: string | null;
};

export type DbExchangeRate = {
  id: string;
  from_currency: string;
  to_currency: string;
  rate: number;
  last_updated: string;
};
