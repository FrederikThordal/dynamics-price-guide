const { query } = require('../_shared/db');
const {
  ok,
  created,
  badRequest,
  notFound,
  methodNotAllowed,
  serverError
} = require('../_shared/response');

const requireId = (req, context) => {
  const id = req.params?.id || req.body?.id;
  if (!id) {
    badRequest(context, 'Missing id');
    return null;
  }
  return id;
};

const parseLabels = (labels) => {
  if (Array.isArray(labels)) return labels.map((label) => String(label));
  if (typeof labels === 'string') {
    try {
      const parsed = JSON.parse(labels);
      return Array.isArray(parsed) ? parsed.map((label) => String(label)) : [];
    } catch {
      return [];
    }
  }
  return [];
};

const handlePackages = async (context, req) => {
  switch (req.method) {
    case 'GET': {
      const rows = await query('SELECT * FROM public.packages ORDER BY name');
      return ok(context, rows);
    }
    case 'POST': {
      const body = req.body || {};
      const rows = await query(
        `INSERT INTO public.packages
          (id, name, recommended, min_monthly_fee, price_per_100, price_per_500, price_per_10k, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         RETURNING *`,
        [
          body.id,
          body.name,
          body.recommended ?? false,
          body.min_monthly_fee,
          body.price_per_100,
          body.price_per_500,
          body.price_per_10k,
          body.status || 'active'
        ]
      );
      return created(context, rows);
    }
    case 'PUT': {
      const id = requireId(req, context);
      if (!id) return;
      const body = req.body || {};
      const rows = await query(
        `UPDATE public.packages
         SET name=$1,
             recommended=$2,
             min_monthly_fee=$3,
             price_per_100=$4,
             price_per_500=$5,
             price_per_10k=$6,
             status=$7
         WHERE id=$8
         RETURNING *`,
        [
          body.name,
          body.recommended ?? false,
          body.min_monthly_fee,
          body.price_per_100,
          body.price_per_500,
          body.price_per_10k,
          body.status || 'active',
          id
        ]
      );
      return ok(context, rows);
    }
    case 'DELETE': {
      const id = requireId(req, context);
      if (!id) return;
      await query('DELETE FROM public.packages WHERE id=$1', [id]);
      return ok(context, { deleted: true });
    }
    default:
      return methodNotAllowed(context);
  }
};

const handleFeatures = async (context, req) => {
  switch (req.method) {
    case 'GET': {
      const packageId = req.query?.package_id;
      if (!packageId) return badRequest(context, 'Missing package_id');
      const rows = await query(
        'SELECT * FROM public.features WHERE package_id=$1',
        [packageId]
      );
      return ok(context, rows);
    }
    case 'POST': {
      const body = req.body || {};
      const rows = await query(
        `INSERT INTO public.features
          (package_id, feature_id, name, quantity, unit, period, notes, is_dynamic, dynamic_formula)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         RETURNING *`,
        [
          body.package_id,
          body.feature_id,
          body.name,
          body.quantity,
          body.unit,
          body.period,
          body.notes || null,
          body.is_dynamic ?? false,
          body.dynamic_formula || null
        ]
      );
      return created(context, rows);
    }
    case 'PUT': {
      const id = requireId(req, context);
      if (!id) return;
      const body = req.body || {};
      const rows = await query(
        `UPDATE public.features
         SET package_id=$1,
             feature_id=$2,
             name=$3,
             quantity=$4,
             unit=$5,
             period=$6,
             notes=$7,
             is_dynamic=$8,
             dynamic_formula=$9
         WHERE id=$10
         RETURNING *`,
        [
          body.package_id,
          body.feature_id,
          body.name,
          body.quantity,
          body.unit,
          body.period,
          body.notes || null,
          body.is_dynamic ?? false,
          body.dynamic_formula || null,
          id
        ]
      );
      return ok(context, rows);
    }
    case 'DELETE': {
      const id = requireId(req, context);
      if (!id) return;
      await query('DELETE FROM public.features WHERE id=$1', [id]);
      return ok(context, { deleted: true });
    }
    default:
      return methodNotAllowed(context);
  }
};

const handlePackageTiers = async (context, req) => {
  switch (req.method) {
    case 'GET': {
      const packageId = req.query?.package_id;
      if (!packageId) return badRequest(context, 'Missing package_id');
      const rows = await query(
        'SELECT * FROM public.package_tiers WHERE package_id=$1 ORDER BY sort_order',
        [packageId]
      );
      return ok(context, rows);
    }
    case 'POST': {
      const body = req.body || {};
      const rows = await query(
        `INSERT INTO public.package_tiers
          (package_id, min_users, max_users, step_size, price_per_step, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6)
         RETURNING *`,
        [
          body.package_id,
          body.min_users ?? null,
          body.max_users ?? null,
          body.step_size,
          body.price_per_step,
          body.sort_order
        ]
      );
      return created(context, rows);
    }
    case 'PUT': {
      const id = requireId(req, context);
      if (!id) return;
      const body = req.body || {};
      const rows = await query(
        `UPDATE public.package_tiers
         SET package_id=$1,
             min_users=$2,
             max_users=$3,
             step_size=$4,
             price_per_step=$5,
             sort_order=$6
         WHERE id=$7
         RETURNING *`,
        [
          body.package_id,
          body.min_users ?? null,
          body.max_users ?? null,
          body.step_size,
          body.price_per_step,
          body.sort_order,
          id
        ]
      );
      return ok(context, rows);
    }
    case 'DELETE': {
      const id = requireId(req, context);
      if (!id) return;
      await query('DELETE FROM public.package_tiers WHERE id=$1', [id]);
      return ok(context, { deleted: true });
    }
    default:
      return methodNotAllowed(context);
  }
};

const handleComplexityFactors = async (context, req) => {
  switch (req.method) {
    case 'GET': {
      const rows = await query('SELECT * FROM public.complexity_factors ORDER BY name');
      const normalized = rows.map((row) => ({
        ...row,
        labels: parseLabels(row.labels)
      }));
      return ok(context, normalized);
    }
    case 'POST': {
      const body = req.body || {};
      const labels = parseLabels(body.labels);
      const rows = await query(
        `INSERT INTO public.complexity_factors
          (id, name, scale, weight, description, labels)
         VALUES ($1,$2,$3,$4,$5,$6::jsonb)
         RETURNING *`,
        [
          body.id,
          body.name,
          body.scale,
          body.weight,
          body.description,
          JSON.stringify(labels)
        ]
      );
      const normalized = rows.map((row) => ({
        ...row,
        labels: parseLabels(row.labels)
      }));
      return created(context, normalized);
    }
    case 'PUT': {
      const id = requireId(req, context);
      if (!id) return;
      const body = req.body || {};
      const labels = parseLabels(body.labels);
      const rows = await query(
        `UPDATE public.complexity_factors
         SET name=$1,
             scale=$2,
             weight=$3,
             description=$4,
             labels=$5::jsonb
         WHERE id=$6
         RETURNING *`,
        [
          body.name,
          body.scale,
          body.weight,
          body.description,
          JSON.stringify(labels),
          id
        ]
      );
      const normalized = rows.map((row) => ({
        ...row,
        labels: parseLabels(row.labels)
      }));
      return ok(context, normalized);
    }
    case 'DELETE': {
      const id = requireId(req, context);
      if (!id) return;
      await query('DELETE FROM public.complexity_factors WHERE id=$1', [id]);
      return ok(context, { deleted: true });
    }
    default:
      return methodNotAllowed(context);
  }
};

const handleSettings = async (context, req) => {
  switch (req.method) {
    case 'GET': {
      const rows = await query('SELECT * FROM public.settings ORDER BY created_at ASC LIMIT 1');
      return ok(context, rows[0] || null);
    }
    case 'PUT': {
      const id = requireId(req, context);
      if (!id) return;
      const body = req.body || {};
      const rows = await query(
        `UPDATE public.settings
         SET currency_code=$1,
             currency_symbol=$2,
             currency_name=$3,
             yearly_discount=$4,
             min_complexity_impact=$5,
             max_complexity_impact=$6,
             company_name=$7,
             pdf_footer=$8,
             logo_url=$9
         WHERE id=$10
         RETURNING *`,
        [
          body.currency_code,
          body.currency_symbol,
          body.currency_name,
          body.yearly_discount,
          body.min_complexity_impact,
          body.max_complexity_impact,
          body.company_name,
          body.pdf_footer,
          body.logo_url || null,
          id
        ]
      );
      return ok(context, rows);
    }
    default:
      return methodNotAllowed(context);
  }
};

const handleExchangeRates = async (context, req) => {
  switch (req.method) {
    case 'GET': {
      const rows = await query('SELECT * FROM public.exchange_rates ORDER BY to_currency');
      return ok(context, rows);
    }
    case 'PUT': {
      const id = requireId(req, context);
      if (!id) return;
      const body = req.body || {};
      const rows = await query(
        `UPDATE public.exchange_rates
         SET rate=$1,
             last_updated=$2
         WHERE id=$3
         RETURNING *`,
        [
          body.rate,
          new Date().toISOString(),
          id
        ]
      );
      return ok(context, rows);
    }
    default:
      return methodNotAllowed(context);
  }
};

const handlePricingPublic = async (context, req) => {
  if (req.method !== 'GET') return methodNotAllowed(context);
  const rows = await query('SELECT public.get_public_pricing_data() AS data');
  return ok(context, rows[0]?.data || null);
};

const handlers = {
  packages: handlePackages,
  features: handleFeatures,
  'package-tiers': handlePackageTiers,
  'complexity-factors': handleComplexityFactors,
  settings: handleSettings,
  'exchange-rates': handleExchangeRates,
  'pricing-public': handlePricingPublic
};

module.exports = async function (context, req) {
  const entity = (req.params?.entity || '').toLowerCase();
  const handler = handlers[entity];

  if (!handler) {
    return notFound(context, `Unknown entity: ${entity}`);
  }

  try {
    await handler(context, req);
  } catch (error) {
    context.log.error(error);
    serverError(context, error);
  }
};