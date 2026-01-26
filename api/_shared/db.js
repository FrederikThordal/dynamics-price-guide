const { Pool } = require('pg');

let pool;

const getPool = () => {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  const config = connectionString
    ? { connectionString }
    : {
        host: process.env.PGHOST,
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
        database: process.env.PGDATABASE
      };

  const sslMode = process.env.PGSSLMODE || 'require';
  const ssl = sslMode === 'disable' ? false : { rejectUnauthorized: false };

  pool = new Pool({
    ...config,
    ssl
  });

  return pool;
};

const query = async (text, params) => {
  const result = await getPool().query(text, params);
  return result.rows;
};

module.exports = {
  query
};