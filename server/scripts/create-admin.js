const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

(async () => {
  const dbPassword = process.env.DB_PASSWORD;
  if (typeof dbPassword !== 'string' || dbPassword.length === 0) throw new Error('DB_PASSWORD is missing. Create server/.env and set it to your PostgreSQL password.');
  const pool = new Pool({ user: process.env.DB_USER || 'postgres', password: dbPassword, host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT || 5432), database: process.env.DB_NAME || 'employee_management' });
  const email = process.argv[2] || 'admin@example.com';
  const password = process.argv[3] || 'admin123';
  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password`,
    ['Administrator', email, hash, 'Admin']
  );
  console.log(`Admin account created/updated for ${email}`);
  await pool.end();
})().catch(error => { console.error(error.message); process.exit(1); });
