const db = require('./db');

async function findMany({ search = '', department_id, status, sort = 'joining_date', order = 'DESC', page = 1, limit = 10 }) {
  const clauses = [];
  const params = [];
  if (search) {
    params.push(`%${search}%`);
    clauses.push(`(LOWER(e.name) LIKE LOWER($${params.length}) OR LOWER(e.email) LIKE LOWER($${params.length}))`);
  }
  if (department_id) { params.push(department_id); clauses.push(`e.department_id=$${params.length}`); }
  if (status) { params.push(status); clauses.push(`e.status=$${params.length}`); }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const safeSort = ['name', 'joining_date', 'salary', 'created_at'].includes(sort) ? sort : 'joining_date';
  const safeOrder = String(order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  const size = Number(limit) || 10;
  const currentPage = Number(page) || 1;
  const count = await db.query(`SELECT count(*) FROM employees e ${where}`, params);
  params.push(size, (currentPage - 1) * size);
  const result = await db.query(`SELECT e.*,d.department_name FROM employees e LEFT JOIN departments d ON d.id=e.department_id ${where} ORDER BY e.${safeSort} ${safeOrder} LIMIT $${params.length - 1} OFFSET $${params.length}`, params);
  return { data: result.rows, total: Number(count.rows[0].count), page: currentPage, limit: size, totalPages: Math.ceil(Number(count.rows[0].count) / size) };
}

async function findById(id) {
  const result = await db.query('SELECT e.*,d.department_name FROM employees e LEFT JOIN departments d ON d.id=e.department_id WHERE e.id=$1', [id]);
  return result.rows[0];
}

async function create(x) {
  const result = await db.query('INSERT INTO employees(name,email,phone,department_id,designation,joining_date,salary,status) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *', [x.name, x.email, x.phone || '', x.department_id || null, x.designation || '', x.joining_date || new Date(), x.salary || 0, x.status || 'Active']);
  return result.rows[0];
}

async function update(id, x) {
  const result = await db.query('UPDATE employees SET name=$1,email=$2,phone=$3,department_id=$4,designation=$5,joining_date=$6,salary=$7,status=$8 WHERE id=$9 RETURNING *', [x.name, x.email, x.phone || '', x.department_id || null, x.designation || '', x.joining_date, x.salary || 0, x.status || 'Active', id]);
  return result.rows[0];
}

async function remove(id) { await db.query('DELETE FROM employees WHERE id=$1', [id]); }

module.exports = { findMany, findById, create, update, remove };
