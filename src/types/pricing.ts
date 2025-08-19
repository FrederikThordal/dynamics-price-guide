export interface Package {
  id: string;
  name: string;
  recommended: boolean;
  minMonthlyFee: number;
  pricePer10: number;    // for 0-100 users (steps of 10)
  pricePer50: number;    // for 101-1,000 users (steps of 50)
  pricePer100: number;   // for 1,001-10,000 users (steps of 100)
  pricePer10k: number;   // for 10,001+ users (steps of 10,000)
  features: Feature[];
  status: 'active' | 'hidden';
  tiers?: PackageTier[];
}

export interface PackageTier {
  id: string;
  packageId: string;
  minUsers?: number;
  maxUsers?: number;
  stepSize: number;
  pricePerStep: number;
  sortOrder: number;
}

export interface Feature {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  period: 'month' | 'year' | 'one-time' | 'none';
  notes?: string;
  isDynamic?: boolean;
  dynamicFormula?: string;
}

export interface ComplexityFactor {
  id: string;
  name: string;
  scale: number; // max value for this factor
  weight: number; // importance weight
  description: string;
  labels: string[]; // descriptions for each score level
}

export interface PricingCalculation {
  userCount: number;
  billableUsers: number;
  tier: 'tier1' | 'tier2' | 'tier3';
  stepSize: number;
  basePrice: number;
  complexityScore: number;
  complexityImpact: number;
  finalMonthlyPrice: number;
  finalYearlyPrice: number;
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

export interface Settings {
  currency: Currency;
  yearlyDiscount: number; // percentage
  minComplexityImpact: number;
  maxComplexityImpact: number;
  logoUrl?: string;
  companyName: string;
  pdfFooter: string;
}

export interface UserAssessment {
  userCount: number;
  currency: Currency;
}