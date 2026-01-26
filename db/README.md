# Database Overview

This folder holds the portable database assets for the app (schema snapshot, migrations, seed data, and docs).

Tables
- packages: Pricing packages and base price configuration. Used by src/db/repositories/packages.repo.ts and src/db/repositories/pricing.repo.ts.
- features: Package features (per package_id). Used by src/db/repositories/features.repo.ts and src/db/repositories/pricing.repo.ts.
- package_tiers: Tiered pricing rules. Used by src/db/repositories/packageTiers.repo.ts and src/db/repositories/pricing.repo.ts.
- complexity_factors: Assessment factors and labels. Used by src/db/repositories/complexityFactors.repo.ts and src/db/repositories/pricing.repo.ts.
- settings: Global pricing settings. Used by src/db/repositories/settings.repo.ts and src/db/repositories/pricing.repo.ts.
- exchange_rates: Currency conversion rates (DKK base). Used by src/db/repositories/exchangeRates.repo.ts and src/db/repositories/pricing.repo.ts.

Functions / RPC
- get_public_pricing_data: Public aggregate for pricing data. Used by src/db/repositories/pricing.repo.ts.

Notes
- db/migrations is a copy of supabase/migrations for portability.
