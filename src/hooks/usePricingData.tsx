import { useQuery } from "@tanstack/react-query";
import { pricingRepo } from "@/db/repositories/pricing.repo";
import { Package, ComplexityFactor, Settings, Currency } from "@/types/pricing";

interface ExchangeRate {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
}

export const usePricingData = () => {
  const { data: pricingData, isLoading } = useQuery({
    queryKey: ['secure-pricing-data'],
    queryFn: pricingRepo.getPublicPricingData
  });

  const packages: Package[] = pricingData?.packages ?? [];
  const complexityFactors: ComplexityFactor[] = pricingData?.complexityFactors ?? [];
  const settings: Settings | undefined = pricingData?.settings;
  const exchangeRates: ExchangeRate[] = pricingData?.exchangeRates ?? [];

  const supportedCurrencies: Currency[] = [
    { code: 'DKK', symbol: 'kr', name: 'Danish Kroner' },
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'GBP', symbol: 'As', name: 'British Pound' },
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