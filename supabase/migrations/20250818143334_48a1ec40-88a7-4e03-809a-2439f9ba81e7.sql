-- Update the get_public_pricing_data function to include dynamic feature fields
CREATE OR REPLACE FUNCTION public.get_public_pricing_data()
RETURNS json
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $function$
  SELECT json_build_object(
    'packages', (
      SELECT json_agg(
        json_build_object(
          'id', p.id,
          'name', p.name,
          'price_per_100', p.price_per_100,
          'price_per_500', p.price_per_500,
          'price_per_10k', p.price_per_10k,
          'min_monthly_fee', p.min_monthly_fee,
          'recommended', p.recommended,
          'features', (
            SELECT json_agg(
              json_build_object(
                'feature_id', f.feature_id,
                'name', f.name,
                'quantity', f.quantity,
                'unit', f.unit,
                'period', f.period,
                'notes', f.notes,
                'is_dynamic', COALESCE(f.is_dynamic, false),
                'dynamic_formula', f.dynamic_formula
              )
            )
            FROM public.features f
            WHERE f.package_id = p.id
          ),
          'tiers', (
            SELECT json_agg(
              json_build_object(
                'min_users', pt.min_users,
                'max_users', pt.max_users,
                'step_size', pt.step_size,
                'price_per_step', pt.price_per_step,
                'sort_order', pt.sort_order
              ) ORDER BY pt.sort_order
            )
            FROM public.package_tiers pt
            WHERE pt.package_id = p.id
          )
        ) ORDER BY p.name
      )
      FROM public.packages p
      WHERE p.status = 'active'
    ),
    'complexity_factors', (
      SELECT json_agg(
        json_build_object(
          'id', cf.id,
          'name', cf.name,
          'description', cf.description,
          'scale', cf.scale,
          'weight', cf.weight,
          'labels', cf.labels
        ) ORDER BY cf.name
      )
      FROM public.complexity_factors cf
    ),
    'settings', (
      SELECT json_build_object(
        'currency_code', s.currency_code,
        'currency_symbol', s.currency_symbol,
        'currency_name', s.currency_name,
        'yearly_discount', s.yearly_discount,
        'min_complexity_impact', s.min_complexity_impact,
        'max_complexity_impact', s.max_complexity_impact
      )
      FROM public.settings s
      ORDER BY s.created_at ASC
      LIMIT 1
    ),
    'exchange_rates', (
      SELECT json_agg(
        json_build_object(
          'from_currency', er.from_currency,
          'to_currency', er.to_currency,
          'rate', er.rate,
          'last_updated', er.last_updated
        ) ORDER BY er.to_currency
      )
      FROM public.exchange_rates er
    )
  );
$function$;