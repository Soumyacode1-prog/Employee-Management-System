# Interview Notes

## Project flow

The React client sends requests to the Express API. Express checks the JWT cookie in authentication middleware, then controllers run parameterized PostgreSQL queries through `pg.Pool`. Results are returned as JSON and React refreshes the relevant screen.

## Key concepts

- PostgreSQL stores users, departments, and employees. One department can have many employees through `employees.department_id`.
- bcrypt stores a one-way password hash. The original password is never saved.
- JWT identifies the logged-in user. It is placed in an HttpOnly cookie, so browser JavaScript cannot read it.
- Middleware runs before controllers. The auth middleware rejects requests without a valid, unexpired token.
- Parameterized queries keep values separate from SQL text and prevent SQL injection.
- Search and filters are applied in SQL. Pagination uses `LIMIT` and `OFFSET`, while a separate `COUNT(*)` gives the total pages.
- Dashboard numbers come from SQL `COUNT`, `GROUP BY`, and filtered aggregates, so they stay current.
- Unique constraints prevent duplicate email addresses and department names.
- React state changes cause only the affected component tree to render again. Forms reuse the same component for create and edit.

## Scaling to 100,000 employees

Keep indexes on email, department, joining date, and searchable name. Add server-side sorting and pagination (already used), connection-pool limits, caching for dashboard aggregates, and database backups. For larger search workloads, PostgreSQL full-text or trigram indexes can replace a basic `ILIKE` search.
