let pool;

function setPool(databasePool) {
  pool = databasePool;
}

function query(text, params = []) {
  if (!pool) throw new Error('Database pool has not been initialized');
  return pool.query(text, params);
}

module.exports = { setPool, query };
