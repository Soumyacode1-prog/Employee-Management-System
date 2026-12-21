const { Pool } = require('pg');

function createDatabase() {
  if (process.env.DATABASE_URL) {
    return new Pool({ connectionString: process.env.DATABASE_URL });
  }

  const password = process.env.DB_PASSWORD;
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('DB_PASSWORD is missing. Create server/.env and set it to your PostgreSQL password.');
  }
  return new Pool({
    user: String(process.env.DB_USER || 'postgres'),
    password,
    host: String(process.env.DB_HOST || 'localhost'),
    port: Number(process.env.DB_PORT || 5432),
    database: String(process.env.DB_NAME || 'employee_management'),
  });
}

module.exports = { createDatabase };
