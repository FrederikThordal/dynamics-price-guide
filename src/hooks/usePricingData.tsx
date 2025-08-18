import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Package, ComplexityFactor, Settings, Currency } from "@/types/pricing";

interface ExchangeRate {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
}

export const usePricingData = () => {
  const { data: pricingData, isLoading } = useQuery({
    queryKey: ['secure-pricing-data'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_public_pricing_data');
      
      if (error) throw error;
      if (!data) throw new Error('No pricing data received');
      
      return data;
    }
  });

  // Process and transform the data to match existing interfaces
  const rawData = pricingData as any;
  
  const packages: Package[] = rawData?.packages?.map((pkg: any) => ({
    id: pkg.id,
    name: pkg.name,
    recommended: pkg.recommended,
    minMonthlyFee: pkg.min_monthly_fee,
    pricePer100: pkg.price_per_100,
    pricePer500: pkg.price_per_500,
    pricePer10k: pkg.price_per_10k,
    status: 'active' as const,
    features: pkg.features?.map((f: any) => ({
      id: f.feature_id,
      name: f.name,
      quantity: f.quantity,
      unit: f.unit,
      period: f.period as 'month' | 'year' | 'one-time' | 'none',
      notes: f.notes,
      isDynamic: f.is_dynamic || false,
      dynamicFormula: f.dynamic_formula
    })) || [],
    tiers: pkg.tiers?.map((t: any) => ({
      id: t.id || `${pkg.id}-${t.sort_order}`,
      packageId: pkg.id,
      minUsers: t.min_users,
      maxUsers: t.max_users,
      stepSize: t.step_size,
      pricePerStep: t.price_per_step,
      sortOrder: t.sort_order
    })) || []
  })) || [];

  const complexityFactors: ComplexityFactor[] = rawData?.complexity_factors?.map((factor: any) => ({
    id: factor.id,
    name: factor.name,
    scale: factor.scale,
    weight: factor.weight,
    description: factor.description,
    labels: Array.isArray(factor.labels) ? factor.labels : JSON.parse(factor.labels as string || '[]')
  })) || [];

  const settings: Settings | undefined = rawData?.settings ? {
    currency: {
      code: rawData.settings.currency_code,
      symbol: rawData.settings.currency_symbol,
      name: rawData.settings.currency_name
    },
    yearlyDiscount: rawData.settings.yearly_discount,
    minComplexityImpact: rawData.settings.min_complexity_impact,
    maxComplexityImpact: rawData.settings.max_complexity_impact,
    companyName: 'Dynamics Solutions',
    pdfFooter: '© 2024 Dynamics Solutions. All rights reserved.',
    logoUrl: null
  } : undefined;

  const exchangeRates: ExchangeRate[] = rawData?.exchange_rates?.map((rate: any) => ({
    fromCurrency: rate.from_currency,
    toCurrency: rate.to_currency,
    rate: parseFloat(rate.rate.toString())
  })) || [];

  const supportedCurrencies: Currency[] = [
    { code: 'DKK', symbol: 'kr', name: 'Danish Kroner' },
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'SEK', symbol: 'kr', name: 'Swedish Kroner' },
    { code: 'NOK', symbol: 'kr', name: 'Norwegian Kroner' }
  ];

  const convertCurrency = (amountInDKK: number, toCurrency: string): number => {
    if (toCurrency === 'DKK') return amountInDKK;
    
    const rate = exchangeRates.find(r => 
      r.fromCurrency === 'DKK' && r.toCurrency === toCurrency
    );
    
    return rate ? Math.round(amountInDKK * rate.rate) : amountInDKK;
  };

  return {
    packages,
    complexityFactors,
    settings,
    supportedCurrencies,
    exchangeRates,
    convertCurrency,
    isLoading
  };
};