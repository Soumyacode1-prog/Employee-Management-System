/**
 * Centralized HTTP client for the frontend.
 * Keeping requests here makes pages/components independent from fetch details.
 */
export async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'include',
  });
  const text = await response.text();
  let body = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    throw new Error('The server returned an invalid response');
  }
  if (!response.ok) throw new Error(body.message || body.error || 'Request failed');
  return body;
}

export const authApi = {
  login: (email, password) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }),
  me: () => request('/api/auth/me'),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
};

export const employeeApi = {
  list: (query = '') => request(`/api/employees${query}`),
  get: (id) => request(`/api/employees/${id}`),
  save: (employee) => request(employee.id ? `/api/employees/${employee.id}` : '/api/employees', {
    method: employee.id ? 'PUT' : 'POST',
    body: JSON.stringify(employee),
  }),
  remove: (id) => request(`/api/employees/${id}`, { method: 'DELETE' }),
};

export const departmentApi = {
  list: () => request('/api/departments'),
  save: (department) => request(department.id ? `/api/departments/${department.id}` : '/api/departments', {
    method: department.id ? 'PUT' : 'POST',
    body: JSON.stringify(department),
  }),
  remove: (id) => request(`/api/departments/${id}`, { method: 'DELETE' }),
  employees: (id) => request(`/api/departments/${id}/employees`),
};
