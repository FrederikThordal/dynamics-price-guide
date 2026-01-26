-- Fix security warning by setting search_path for the function
CREATE OR REPLACE FUNCTION public.calculate_dynamic_feature_quantity(
  formula text,
  user_count integer,
  monthly_cost numeric DEFAULT 0
) RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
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