import { Package, ComplexityFactor, PricingCalculation, Settings, PackageTier } from "@/types/pricing";

export function calculateBillableUsers(userCount: number, packageTiers?: PackageTier[]): { 
  billableUsers: number; 
  tier: 'tier1' | 'tier2' | 'tier3';
  stepSize: number;
  pricePerStep: number;
} {
  // Use custom tiers if available, otherwise fall back to default logic
  if (packageTiers && packageTiers.length > 0) {
    const sortedTiers = [...packageTiers].sort((a, b) => a.sortOrder - b.sortOrder);
    
    for (const tier of sortedTiers) {
      const minUsers = tier.minUsers ?? 0;
      const maxUsers = tier.maxUsers ?? Infinity;
      
      if (userCount >= minUsers && userCount <= maxUsers) {
        const billableUsers = Math.ceil(userCount / tier.stepSize) * tier.stepSize;
        // Map to legacy tier names based on typical ranges
        let tierName: 'tier1' | 'tier2' | 'tier3';
        if (maxUsers <= 1000) tierName = 'tier1';
        else if (maxUsers <= 10000) tierName = 'tier2';
        else tierName = 'tier3';
        
        return { 
          billableUsers, 
          tier: tierName, 
          stepSize: tier.stepSize,
          pricePerStep: tier.pricePerStep
        };
      }
    }
  }

  // Fallback to original tiered logic
  if (userCount <= 100) {
    // 0–100 → steps of 10
    const stepSize = 10;
    let billableUsers = Math.ceil(userCount / stepSize) * stepSize;
    // Ensure minimum step when userCount > 0
    if (userCount > 0 && billableUsers === 0) billableUsers = stepSize;
    return { billableUsers, tier: 'tier1', stepSize, pricePerStep: 0 };
  } else if (userCount <= 1000) {
    // 101–1,000 → steps of 50
    const stepSize = 50;
    const billableUsers = Math.ceil(userCount / stepSize) * stepSize;
    return { billableUsers, tier: 'tier1', stepSize, pricePerStep: 0 };
  } else if (userCount <= 10000) {
    // 1,001–10,000 → steps of 100
    const stepSize = 100;
    const billableUsers = Math.ceil(userCount / stepSize) * stepSize;
    return { billableUsers, tier: 'tier2', stepSize, pricePerStep: 0 };
  } else {
    // 10,001+ → steps of 10,000
    const stepSize = 10000;
    const billableUsers = Math.ceil(userCount / stepSize) * stepSize;
    return { billableUsers, tier: 'tier3', stepSize, pricePerStep: 0 };
  }
}

export function calculateBasePrice(
  billableUsers: number, 
  tier: 'tier1' | 'tier2' | 'tier3',
  stepSize: number,
  pricePerStep: number,
  pkg: Package
): number {
  let basePrice = 0;
  
  // Use pricePerStep if available (from new tier system)
  if (pricePerStep > 0) {
    basePrice = (billableUsers / stepSize) * pricePerStep;
  } else {
    // Use the appropriate pricing based on user count and step size
    if (billableUsers <= 100) {
      // 0-100 users: steps of 10, use pricePer10
      basePrice = (billableUsers / 10) * pkg.pricePer10;
    } else if (billableUsers <= 1000) {
      // 101-1,000 users: steps of 50, use pricePer50
      basePrice = (billableUsers / 50) * pkg.pricePer50;
    } else if (billableUsers <= 10000) {
      // 1,001-10,000 users: steps of 100, use pricePer100
      basePrice = (billableUsers / 100) * pkg.pricePer100;
    } else {
      // 10,001+ users: steps of 10,000, use pricePer10k
      basePrice = (billableUsers / 10000) * pkg.pricePer10k;
    }
  }
  
  // Enforce minimum monthly fee
  return Math.max(basePrice, pkg.minMonthlyFee);
}

export function calculateComplexityScore(
  factors: ComplexityFactor[],
  userScores: Record<string, number>,
  settings: Settings
): { score: number; impact: number } {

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
  
  return { score: ratio * 100, impact };
}

export function calculateFinalPricing(
  userCount: number,
  pkg: Package,
  complexityScores: Record<string, number>,
  complexityFactors: ComplexityFactor[],
  settings: Settings,
  convertCurrency?: (amount: number, toCurrency: string) => number,
  selectedCurrency?: string
): PricingCalculation {
  const { billableUsers, tier, stepSize, pricePerStep } = calculateBillableUsers(userCount, pkg.tiers);
  const basePrice = calculateBasePrice(billableUsers, tier, stepSize, pricePerStep, pkg);
  const { score: complexityScore, impact: complexityImpact } = 
    calculateComplexityScore(complexityFactors, complexityScores, settings);
  
  let finalMonthlyPrice = basePrice * (1 + complexityImpact / 100);
  let finalYearlyPrice = finalMonthlyPrice * 12 * (1 - settings.yearlyDiscount / 100);

  // Convert currency if function is provided and currency is different from DKK
  if (convertCurrency && selectedCurrency && selectedCurrency !== 'DKK') {
    finalMonthlyPrice = convertCurrency(finalMonthlyPrice, selectedCurrency);
    finalYearlyPrice = convertCurrency(finalYearlyPrice, selectedCurrency);
  }
  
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

export function calculateDynamicFeatureQuantity(
  feature: import("@/types/pricing").Feature,
  userCount: number,
  monthlyCost: number = 0
): number {
  if (!feature.isDynamic || !feature.dynamicFormula) {
    return feature.quantity;
  }

  try {
    // Simple formula evaluation for users and cost variables
    let formula = feature.dynamicFormula;
    
    // Replace variables with actual values
    formula = formula.replace(/users/g, userCount.toString());
    formula = formula.replace(/cost/g, monthlyCost.toString());
    
    // Evaluate basic mathematical expressions
    // This is a simplified evaluator for expressions like "users * 0.05 + 2"
    const result = Function(`"use strict"; return (${formula})`)();
    
    // Return as integer, ensuring minimum of 1
    return Math.max(1, Math.floor(result));
  } catch (error) {
    console.error('Error calculating dynamic feature quantity:', error);
    return Math.max(1, feature.quantity);
  }
}