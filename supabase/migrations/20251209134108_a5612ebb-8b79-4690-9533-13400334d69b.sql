UPDATE public.complexity_factors 
SET labels = '["Standard (08:00–17:00)", "Extended (07:00–19:00)", "Extended+ (06:00–20:00)", "24/7 operations"]'::jsonb,
    updated_at = now()
WHERE id = 'hours' OR name ILIKE '%operating hours%';