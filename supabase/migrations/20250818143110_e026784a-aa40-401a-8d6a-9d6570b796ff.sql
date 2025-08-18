-- Update Solution Support features to scale with user count and payment
-- Remove the fixed quantity and make it dynamic based on user count

-- First, let's add a new column to track if a feature should be calculated dynamically
ALTER TABLE public.features ADD COLUMN IF NOT EXISTS is_dynamic boolean DEFAULT false;
ALTER TABLE public.features ADD COLUMN IF NOT EXISTS dynamic_formula text;

-- Update the Solution Support features to be dynamic
UPDATE public.features 
SET 
  quantity = 0, -- Set to 0 since it will be calculated dynamically
  is_dynamic = true,
  dynamic_formula = CASE 
    WHEN feature_id = 'solution_support' AND package_id = 'basic' THEN 'users * 0.05 + 2' -- 5% of users + 2 base tickets
    WHEN feature_id = 'solution_support' AND package_id = 'premium' THEN 'users * 0.08 + 5' -- 8% of users + 5 base tickets  
    WHEN feature_id = 'solution_support' AND package_id = 'enterprise' THEN 'users * 0.12 + 10' -- 12% of users + 10 base tickets
    ELSE NULL
  END,
  notes = CASE 
    WHEN feature_id = 'solution_support' AND package_id = 'basic' THEN 'Scales with user count: 5% of users + 2 base tickets'
    WHEN feature_id = 'solution_support' AND package_id = 'premium' THEN 'Scales with user count: 8% of users + 5 base tickets'
    WHEN feature_id = 'solution_support' AND package_id = 'enterprise' THEN 'Scales with user count: 12% of users + 10 base tickets'
    ELSE notes
  END
WHERE name = 'Solution Support';

-- Create a function to calculate dynamic feature quantities
CREATE OR REPLACE FUNCTION public.calculate_dynamic_feature_quantity(
  formula text,
  user_count integer,
  monthly_cost numeric DEFAULT 0
) RETURNS integer
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  result numeric;
  sql_query text;
BEGIN
  -- Replace placeholders in the formula
  sql_query := 'SELECT ' || 
    replace(
      replace(formula, 'users', user_count::text),
      'cost', COALESCE(monthly_cost, 0)::text
    );
  
  -- Execute the formula and get the result
  EXECUTE sql_query INTO result;
  
  -- Return as integer, ensuring minimum of 1
  RETURN GREATEST(1, FLOOR(result));
EXCEPTION
  WHEN OTHERS THEN
    -- If formula fails, return a safe default
    RETURN 1;
END;
$$;