-- Fix the dynamic formulas for Solution Support features using correct feature_ids
UPDATE public.features 
SET 
  dynamic_formula = CASE 
    WHEN feature_id = 'support-basic' THEN 'users * 0.05 + 2'
    WHEN feature_id = 'support-premium' THEN 'users * 0.08 + 5'  
    WHEN feature_id = 'support-enterprise' THEN 'users * 0.12 + 10'
    ELSE dynamic_formula
  END,
  notes = CASE 
    WHEN feature_id = 'support-basic' THEN 'Scales with user count: 5% of users + 2 base tickets'
    WHEN feature_id = 'support-premium' THEN 'Scales with user count: 8% of users + 5 base tickets'
    WHEN feature_id = 'support-enterprise' THEN 'Scales with user count: 12% of users + 10 base tickets'
    ELSE notes
  END
WHERE name = 'Solution Support' AND feature_id IN ('support-basic', 'support-premium', 'support-enterprise');