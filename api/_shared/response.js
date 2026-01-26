const json = (context, status, body) => {
  context.res = {
    status,
    headers: {
      'Content-Type': 'application/json'
    },
    body
  };
};

const ok = (context, body) => json(context, 200, body);
const created = (context, body) => json(context, 201, body);
const badRequest = (context, message) => json(context, 400, { error: message });
const notFound = (context, message) => json(context, 404, { error: message });
const methodNotAllowed = (context) => json(context, 405, { error: 'Method not allowed' });
const serverError = (context, error) => {
  const message = error instanceof Error ? error.message : 'Server error';
  json(context, 500, { error: message });
};

module.exports = {
  ok,
  created,
  badRequest,
  notFound,
  methodNotAllowed,
  serverError
};