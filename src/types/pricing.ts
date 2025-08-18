export interface Package {
  id: string;
  name: string;
  recommended: boolean;
  minMonthlyFee: number;
  pricePer100: number;
  pricePer500: number;
  pricePer10k: number;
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