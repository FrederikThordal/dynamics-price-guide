import { Package, ComplexityFactor, PricingCalculation, Settings } from "@/types/pricing";
import { supportedCurrencies } from "@/data/seedData";

export function calculateBillableUsers(userCount: number): { 
  billableUsers: number; 
  tier: 'tier1' | 'tier2' | 'tier3';
  stepSize: number;
} {
  if (userCount <= 1000) {
    // Tier 1: ≤1,000 → steps of 100
    const stepSize = 100;
    const billableUsers = Math.ceil(userCount / stepSize) * stepSize;
    return { billableUsers, tier: 'tier1', stepSize };
  } else if (userCount <= 10000) {
    // Tier 2: 1,001–10,000 → steps of 500
    const stepSize = 500;
    const billableUsers = Math.ceil(userCount / stepSize) * stepSize;
    return { billableUsers, tier: 'tier2', stepSize };
  } else {
    // Tier 3: 10,001+ → steps of 10,000
    const stepSize = 10000;
    const billableUsers = Math.ceil(userCount / stepSize) * stepSize;
    return { billableUsers, tier: 'tier3', stepSize };
  }
}

export function calculateBasePrice(
  billableUsers: number, 
  tier: 'tier1' | 'tier2' | 'tier3',
  stepSize: number,
  pkg: Package
): number {
  let basePrice = 0;
  
  if (tier === 'tier1') {
    basePrice = (billableUsers / stepSize) * pkg.pricePer100;
  } else if (tier === 'tier2') {
    basePrice = (billableUsers / stepSize) * pkg.pricePer500;
  } else {
    basePrice = (billableUsers / stepSize) * pkg.pricePer10k;
  }
  
  // Enforce minimum monthly fee
  return Math.max(basePrice, pkg.minMonthlyFee);
}

export function calculateComplexityScore(
  factors: ComplexityFactor[],
  userScores: Record<string, number>
): { score: number; impact: number; settings: Settings } {
  const settings: Settings = {
    currency: supportedCurrencies[0], // USD
    yearlyDiscount: 10,
    minComplexityImpact: 0,
    maxComplexityImpact: 50,
    companyName: "Dynamics Solutions",
    pdfFooter: "© 2024 Dynamics Solutions. All rights reserved."
  };

  // Calculate weighted score
  let totalWeightedScore = 0;
  let totalMaxWeightedScore = 0;
  
  factors.forEach(factor => {
    const userScore = userScores[factor.id] || 0;
    totalWeightedScore += userScore * factor.weight;
    totalMaxWeightedScore += factor.scale * factor.weight;
  });
  
  // Calculate ratio (0-1)
  const ratio = totalMaxWeightedScore > 0 ? totalWeightedScore / totalMaxWeightedScore : 0;
  
  // Calculate impact percentage
  const impact = settings.minComplexityImpact + 
    ratio * (settings.maxComplexityImpact - settings.minComplexityImpact);
  
  return { score: ratio * 100, impact, settings };
}

export function calculateFinalPricing(
  userCount: number,
  pkg: Package,
  complexityScores: Record<string, number>,
  complexityFactors: ComplexityFactor[]
): PricingCalculation {
  const { billableUsers, tier, stepSize } = calculateBillableUsers(userCount);
  const basePrice = calculateBasePrice(billableUsers, tier, stepSize, pkg);
  const { score: complexityScore, impact: complexityImpact, settings } = 
    calculateComplexityScore(complexityFactors, complexityScores);
  
  const finalMonthlyPrice = basePrice * (1 + complexityImpact / 100);
  const finalYearlyPrice = finalMonthlyPrice * 12 * (1 - settings.yearlyDiscount / 100);
  
  return {
    userCount,
    billableUsers,
    tier,
    stepSize,
    basePrice,
    complexityScore,
    complexityImpact,
    finalMonthlyPrice,
    finalYearlyPrice
  };
}

export function formatCurrency(amount: number, currencyCode: string = 'USD'): string {
  const localeMap: Record<string, string> = {
    'USD': 'en-US',
    'GBP': 'en-GB', 
    'DKK': 'da-DK',
    'SEK': 'sv-SE',
    'NOK': 'nb-NO'
  };

  return new Intl.NumberFormat(localeMap[currencyCode] || 'en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}