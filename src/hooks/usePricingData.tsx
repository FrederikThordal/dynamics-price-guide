import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Package, ComplexityFactor, Settings, Currency } from "@/types/pricing";

interface ExchangeRate {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
}

export const usePricingData = () => {
  const { data: packages = [], isLoading: packagesLoading } = useQuery({
    queryKey: ['packages'],
    queryFn: async () => {
      const { data: packagesData, error: packagesError } = await supabase
        .from('packages')
        .select('*')
        .eq('status', 'active')
        .order('name');
      
      if (packagesError) throw packagesError;

      const { data: featuresData, error: featuresError } = await supabase
        .from('features')
        .select('*');
      
      if (featuresError) throw featuresError;

      const { data: tiersData, error: tiersError } = await supabase
        .from('package_tiers')
        .select('*')
        .order('sort_order');
      
      if (tiersError) throw tiersError;

      // Group features by package_id
      const featuresByPackage = featuresData.reduce((acc, feature) => {
        if (!acc[feature.package_id]) {
          acc[feature.package_id] = [];
        }
        acc[feature.package_id].push({
          id: feature.feature_id,
          name: feature.name,
          quantity: feature.quantity,
          unit: feature.unit,
          period: feature.period as 'month' | 'year' | 'one-time' | 'none',
          notes: feature.notes
        });
        return acc;
      }, {} as Record<string, any[]>);

      // Group tiers by package_id
      const tiersByPackage = tiersData.reduce((acc, tier) => {
        if (!acc[tier.package_id]) {
          acc[tier.package_id] = [];
        }
        acc[tier.package_id].push({
          id: tier.id,
          packageId: tier.package_id,
          minUsers: tier.min_users,
          maxUsers: tier.max_users,
          stepSize: tier.step_size,
          pricePerStep: tier.price_per_step,
          sortOrder: tier.sort_order
        });
        return acc;
      }, {} as Record<string, any[]>);

      // Combine packages with their features and tiers
      return packagesData.map(pkg => ({
        id: pkg.id,
        name: pkg.name,
        recommended: pkg.recommended,
        minMonthlyFee: pkg.min_monthly_fee,
        pricePer100: pkg.price_per_100,
        pricePer500: pkg.price_per_500,
        pricePer10k: pkg.price_per_10k,
        status: pkg.status as 'active' | 'hidden',
        features: featuresByPackage[pkg.id] || [],
        tiers: tiersByPackage[pkg.id] || []
      })) as Package[];
    }
  });

  const { data: complexityFactors = [], isLoading: factorsLoading } = useQuery({
    queryKey: ['complexity-factors'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('complexity_factors')
        .select('*')
        .order('name');
      
      if (error) throw error;
      
      return data.map(factor => ({
        id: factor.id,
        name: factor.name,
        scale: factor.scale,
        weight: factor.weight,
        description: factor.description,
        labels: Array.isArray(factor.labels) ? factor.labels : JSON.parse(factor.labels as string || '[]')
      })) as ComplexityFactor[];
    }
  });

  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .limit(1)
        .single();
      
      if (error) throw error;
      
      const currency: Currency = {
        code: data.currency_code,
        symbol: data.currency_symbol,
        name: data.currency_name
      };

      return {
        currency,
        yearlyDiscount: data.yearly_discount,
        minComplexityImpact: data.min_complexity_impact,
        maxComplexityImpact: data.max_complexity_impact,
        companyName: data.company_name,
        pdfFooter: data.pdf_footer,
        logoUrl: data.logo_url
      } as Settings;
    }
  });

  const { data: exchangeRates = [] } = useQuery({
    queryKey: ['exchange-rates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('exchange_rates')
        .select('*');
      
      if (error) throw error;
      
      return data.map(rate => ({
        fromCurrency: rate.from_currency,
        toCurrency: rate.to_currency,
        rate: parseFloat(rate.rate.toString())
      })) as ExchangeRate[];
    }
  });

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
    isLoading: packagesLoading || factorsLoading || settingsLoading
  };
};