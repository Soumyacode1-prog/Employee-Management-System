const db = require('./db');

async function findMany() {
  const result = await db.query('SELECT d.*,count(e.id)::int employee_count FROM departments d LEFT JOIN employees e ON e.department_id=d.id GROUP BY d.id ORDER BY d.department_name');
  return result.rows;
}
async function create(x) { const r = await db.query('INSERT INTO departments(department_name,description) VALUES($1,$2) RETURNING *', [x.department_name, x.description || '']); return r.rows[0]; }
async function update(id, x) { const r = await db.query('UPDATE departments SET department_name=$1,description=$2 WHERE id=$3 RETURNING *', [x.department_name, x.description || '', id]); return r.rows[0]; }
async function remove(id) { await db.query('DELETE FROM departments WHERE id=$1', [id]); }
async function employees(id) { const r = await db.query('SELECT e.*,d.department_name FROM employees e JOIN departments d ON d.id=e.department_id WHERE d.id=$1 ORDER BY e.name', [id]); return r.rows; }

module.exports = { findMany, create, update, remove, employees };
