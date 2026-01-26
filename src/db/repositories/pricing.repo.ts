import { apiClient } from '@/db/apiClient';
import type { Package, ComplexityFactor, Settings } from '@/types/pricing';

export type ExchangeRate = {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
};

export type PublicPricingData = {
  packages: Package[];
  complexityFactors: ComplexityFactor[];
  settings?: Settings;
  exchangeRates: ExchangeRate[];
};

export const pricingRepo = {
  async getPublicPricingData(): Promise<PublicPricingData> {
    const data = await apiClient.get<any>('/db/pricing-public');
    if (!data) throw new Error('No pricing data received');

    const rawData = data as any;

    const packages: Package[] = rawData?.packages?.map((pkg: any) => ({
      id: pkg.id,
      name: pkg.name,
      recommended: pkg.recommended,
      minMonthlyFee: pkg.min_monthly_fee,
      pricePer100: pkg.price_per_100,
      pricePer500: pkg.price_per_500,
      pricePer10k: pkg.price_per_10k,
      status: 'active' as const,
      features: pkg.features?.map((feature: any) => ({
        id: feature.feature_id,
        name: feature.name,
        quantity: feature.quantity,
        unit: feature.unit,
        period: feature.period as 'month' | 'year' | 'one-time' | 'none',
        notes: feature.notes,
        isDynamic: feature.is_dynamic || false,
        dynamicFormula: feature.dynamic_formula
      })) || [],
      tiers: pkg.tiers?.map((tier: any) => ({
        id: tier.id || `${pkg.id}-${tier.sort_order}`,
        packageId: pkg.id,
        minUsers: tier.min_users,
        maxUsers: tier.max_users,
        stepSize: tier.step_size,
        pricePerStep: tier.price_per_step,
        sortOrder: tier.sort_order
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
      pdfFooter: 'Ac 2024 Dynamics Solutions. All rights reserved.',
      logoUrl: null
    } : undefined;

    const exchangeRates: ExchangeRate[] = rawData?.exchange_rates?.map((rate: any) => ({
      fromCurrency: rate.from_currency,
      toCurrency: rate.to_currency,
      rate: parseFloat(rate.rate.toString())
    })) || [];

    return {
      packages,
      complexityFactors,
      settings,
      exchangeRates
    };
  }
};
