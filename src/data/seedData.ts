import { Package, ComplexityFactor, Settings, Currency } from "@/types/pricing";

export const supportedCurrencies: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'DKK', symbol: 'kr', name: 'Danish Kroner' },
  { code: 'SEK', symbol: 'kr', name: 'Swedish Kroner' },
  { code: 'NOK', symbol: 'kr', name: 'Norwegian Kroner' }
];

export const seedPackages: Package[] = [
  {
    id: "basic",
    name: "Basic",
    recommended: false,
    minMonthlyFee: 13500,
    pricePer10: 250,        // 2500/10 = 250 per 10-user step
    pricePer50: 1000,       // 10000/10 = 1000 per 50-user step
    pricePer100: 2500,      // keeping original
    pricePer10k: 150000,
    status: "active",
    features: [
      {
        id: "support-basic",
        name: "Solution Support",
        quantity: 5,
        unit: "tickets",
        period: "month"
      },
      {
        id: "releases-basic",
        name: "Releases",
        quantity: 2,
        unit: "releases",
        period: "year"
      },
      {
        id: "workshop-basic",
        name: "Workshop",
        quantity: 1,
        unit: "workshop",
        period: "year"
      }
    ]
  },
  {
    id: "premium",
    name: "Premium",
    recommended: true,
    minMonthlyFee: 32650,
    pricePer10: 500,        // 5000/10 = 500 per 10-user step
    pricePer50: 2000,       // 20000/10 = 2000 per 50-user step
    pricePer100: 5000,      // keeping original
    pricePer10k: 300000,
    status: "active",
    features: [
      {
        id: "support-premium",
        name: "Solution Support",
        quantity: 10,
        unit: "tickets",
        period: "month"
      },
      {
        id: "change-guidance-premium",
        name: "Change Guidance",
        quantity: 3,
        unit: "blocks",
        period: "month"
      },
      {
        id: "release-assessments-premium",
        name: "Release Assessments",
        quantity: 1,
        unit: "assessment",
        period: "year"
      },
      {
        id: "releases-premium",
        name: "Releases",
        quantity: 2,
        unit: "releases",
        period: "year"
      },
      {
        id: "workshop-premium",
        name: "Workshop",
        quantity: 1,
        unit: "workshop",
        period: "year"
      }
    ]
  },
  {
    id: "enterprise",
    name: "Enterprise",
    recommended: false,
    minMonthlyFee: 75048,
    pricePer10: 900,        // 9000/10 = 900 per 10-user step
    pricePer50: 3600,       // 36000/10 = 3600 per 50-user step
    pricePer100: 9000,      // keeping original
    pricePer10k: 520000,
    status: "active",
    features: [
      {
        id: "support-enterprise",
        name: "Solution Support",
        quantity: 20,
        unit: "tickets",
        period: "month"
      },
      {
        id: "change-guidance-enterprise",
        name: "Change Guidance",
        quantity: 5,
        unit: "blocks",
        period: "month"
      },
      {
        id: "release-assessments-enterprise",
        name: "Release Assessments",
        quantity: 2,
        unit: "assessments",
        period: "year"
      },
      {
        id: "releases-enterprise",
        name: "Releases",
        quantity: 2,
        unit: "releases",
        period: "year"
      },
      {
        id: "workshop-enterprise",
        name: "Workshop",
        quantity: 1,
        unit: "workshop",
        period: "year"
      },
      {
        id: "uptime-monitoring",
        name: "Uptime Monitoring",
        quantity: 5,
        unit: "jobs",
        period: "none"
      },
      {
        id: "license-optimization",
        name: "Licence Optimisation",
        quantity: 30,
        unit: "processes",
        period: "none"
      },
      {
        id: "automated-testing",
        name: "Automated Testing",
        quantity: 1,
        unit: "included",
        period: "none"
      }
    ]
  }
];

export const seedComplexityFactors: ComplexityFactor[] = [
  {
    id: "timezones",
    name: "Timezones",
    scale: 5,
    weight: 0.15,
    description: "Number of timezones your organisation operates across",
    labels: ["Single timezone", "2 timezones", "3 timezones", "4 timezones", "5+ timezones"]
  },
  {
    id: "operating-hours",
    name: "Operating Hours",
    scale: 4,
    weight: 0.1,
    description: "Business hours coverage requirements",
    labels: ["Standard (8-5)", "Extended (7-7)", "Extended+ (6-8)", "24/7 Operations"]
  },
  {
    id: "entities",
    name: "Business Entities",
    scale: 5,
    weight: 0.2,
    description: "Number of separate business entities or subsidiaries",
    labels: ["1 entity", "2–3 entities", "4–6 entities", "7–10 entities", "10+ entities"]
  },
  {
    id: "integrations",
    name: "System Integrations",
    scale: 5,
    weight: 0.25,
    description: "Number of external systems integrated with Dynamics 365",
    labels: ["0-2 systems", "3-5 systems", "6-10 systems", "11-15 systems", "15+ systems"]
  },
  {
    id: "projects",
    name: "Active Projects",
    scale: 4,
    weight: 0.15,
    description: "Number of concurrent implementation/upgrade projects",
    labels: ["1-2 projects", "3-4 projects", "5-7 projects", "8+ projects"]
  },
  {
    id: "maturity",
    name: "Digital Maturity",
    scale: 5,
    weight: 0.15,
    description: "Organisation's digital transformation maturity level",
    labels: ["Beginning", "Developing", "Defined", "Managed", "Optimised"]
  }
];

export const seedSettings: Settings = {
  currency: supportedCurrencies[0], // USD
  yearlyDiscount: 10, // 10% discount for yearly
  minComplexityImpact: 0,
  maxComplexityImpact: 50,
  companyName: "Dynamics Solutions",
  pdfFooter: "© 2024 Dynamics Solutions. All rights reserved."
};