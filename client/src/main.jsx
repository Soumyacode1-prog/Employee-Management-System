import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'include'
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || body.error || 'Request failed');
  return body;
};

function Login({ onLogin }) {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const submit = async (event) => {
    event.preventDefault(); setError('');
    try { const result = await request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }); onLogin(result.user); }
    catch (err) { setError(err.message); }
  };
  return <div className="login"><form onSubmit={submit}><h1>TeamDesk</h1><p>Sign in to manage your team</p><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required /><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required /><button>Sign in</button>{error && <small className="error">{error}</small>}</form></div>;
}

function App() {
  const [user, setUser] = useState(null); const [page, setPage] = useState('dashboard');
  useEffect(() => { request('/api/auth/me').then(setUser).catch(() => {}); }, []);
  if (!user) return <Login onLogin={setUser} />;
  const logout = async () => { await request('/api/auth/logout', { method: 'POST' }); setUser(null); };
  return <div className="layout"><aside><h2>TEAMDESK</h2>{['dashboard', 'employees', 'departments'].map(item => <button key={item} className={page === item ? 'selected' : ''} onClick={() => setPage(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}<button className="logout" onClick={logout}>Logout</button></aside><main><header><div><h1>{page[0].toUpperCase() + page.slice(1)}</h1><span>Employee management</span></div><b>{user.name}</b></header>{page === 'dashboard' ? <Dashboard /> : page === 'employees' ? <Employees /> : <Departments />}</main></div>;
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { request('/api/dashboard/stats').then(setStats).catch(err => setError(err.message)); }, []);
  if (error) return <section className="card error-box"><h2>Dashboard unavailable</h2><p>{error}</p><button onClick={() => window.location.reload()}>Retry</button></section>;
  if (!stats) return <section className="card">Loading dashboard...</section>;
  return <><div className="stats">{[['Total employees', stats.total_employees], ['Active employees', stats.active_employees], ['Inactive employees', stats.inactive_employees], ['Departments', stats.total_departments]].map(([label, value]) => <div className="card" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><section className="card"><h2>Recently added employees</h2><EmployeeTable rows={stats.recent_employees} /></section></>;
}

function EmployeeTable({ rows, actions, onView }) { return <table><thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Designation</th><th>Status</th>{actions && <th>Actions</th>}</tr></thead><tbody>{rows.map(employee => <tr key={employee.id}><td><button className="link" onClick={() => onView && onView(employee.id)}>{employee.name}</button></td><td>{employee.email}</td><td>{employee.department_name || '—'}</td><td>{employee.designation}</td><td><span className="pill">{employee.status}</span></td>{actions && <td>{actions(employee)}</td>}</tr>)}</tbody></table>; }

function Employees() {
  const [result, setResult] = useState({ data: [], totalPages: 1, total: 0 }); const [departments, setDepartments] = useState([]); const [filters, setFilters] = useState({ search: '', status: '', department_id: '', page: 1 }); const [editing, setEditing] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = () => { setLoading(true); setError(''); return request(`/api/employees?search=${encodeURIComponent(filters.search)}&status=${filters.status}&department_id=${filters.department_id}&page=${filters.page}&limit=8`).then(setResult).catch(err => setError(err.message)).finally(() => setLoading(false)); };
  useEffect(() => { request('/api/departments').then(setDepartments).catch(err => setError(err.message)); }, []); useEffect(load, [filters]);
  const remove = async id => { if (window.confirm('Delete this employee?')) { try { await request(`/api/employees/${id}`, { method: 'DELETE' }); await load(); } catch (err) { setError(err.message); } } };
  return <><div className="toolbar"><input placeholder="Search by name" value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value, page: 1 })} /><select value={filters.department_id} onChange={e => setFilters({ ...filters, department_id: e.target.value, page: 1 })}><option value="">All departments</option>{departments.map(d => <option key={d.id} value={d.id}>{d.department_name}</option>)}</select><select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value, page: 1 })}><option value="">All status</option><option>Active</option><option>Inactive</option></select><button onClick={() => setEditing({ status: 'Active' })}>Add employee</button></div><section className="card">{error && <div className="error-box"><b>Could not load employee data</b><p>{error}</p><button onClick={load}>Retry</button></div>}{loading ? <p>Loading employees...</p> : !error && result.data.length === 0 ? <div className="empty"><h2>No employees found</h2><p>Add an employee to start building your team.</p></div> : !error && <><EmployeeTable rows={result.data} actions={employee => <><button className="link" onClick={() => setEditing(employee)}>Edit</button><button className="link danger" onClick={() => remove(employee.id)}>Delete</button></>} /><div className="pages">Page {filters.page} of {result.totalPages || 1}<button disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Previous</button><button disabled={filters.page >= result.totalPages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next</button></div></>}</section>{editing && <EmployeeForm employee={editing} departments={departments} close={() => setEditing(null)} saved={() => { setEditing(null); load(); }} />}</>;
}

function EmployeeForm({ employee, departments, close, saved }) { const [form, setForm] = useState(employee); const change = e => setForm({ ...form, [e.target.name]: e.target.value }); const submit = async e => { e.preventDefault(); await request(form.id ? `/api/employees/${form.id}` : '/api/employees', { method: form.id ? 'PUT' : 'POST', body: JSON.stringify(form) }); saved(); }; return <div className="overlay"><form className="modal" onSubmit={submit}><h2>{form.id ? 'Edit' : 'Add'} employee</h2>{[['name', 'Name'], ['email', 'Email'], ['phone', 'Phone'], ['designation', 'Designation'], ['joining_date', 'Joining date'], ['salary', 'Salary']].map(([name, label]) => <label key={name}>{label}<input name={name} type={name === 'joining_date' ? 'date' : name === 'salary' ? 'number' : 'text'} value={form[name] || ''} onChange={change} required={['name', 'email', 'phone', 'designation', 'joining_date', 'salary'].includes(name)} /></label>)}<label>Department<select name="department_id" value={form.department_id || ''} onChange={change}><option value="">Select department</option>{departments.map(d => <option key={d.id} value={d.id}>{d.department_name}</option>)}</select></label><label>Status<select name="status" value={form.status || 'Active'} onChange={change}><option>Active</option><option>Inactive</option></select></label><div className="actions"><button type="button" className="muted" onClick={close}>Cancel</button><button>Save</button></div></form></div>; }

function Departments() { const [rows, setRows] = useState([]); const [editing, setEditing] = useState(null); const [error, setError] = useState(''); const load = () => request('/api/departments').then(setRows).catch(e => setError(e.message)); useEffect(load, []); const remove = async id => { if (window.confirm('Delete this department?')) { try { await request(`/api/departments/${id}`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); } } }; return <><div className="toolbar"><button onClick={() => setEditing({})}>Add department</button></div><section className="card">{error ? <div className="error-box"><h2>Departments unavailable</h2><p>{error}</p><button onClick={load}>Retry</button></div> : <table><thead><tr><th>Department</th><th>Description</th><th>Employees</th><th>Actions</th></tr></thead><tbody>{rows.map(row => <tr key={row.id}><td>{row.department_name}</td><td>{row.description || '—'}</td><td>{row.employee_count}</td><td><button className="link" onClick={() => setEditing(row)}>Edit</button><button className="link danger" onClick={() => remove(row.id)}>Delete</button></td></tr>)}</tbody></table>}</section>{editing && <div className="overlay"><form className="modal department-form" onSubmit={async e => { e.preventDefault(); const body = Object.fromEntries(new FormData(e.target)); try { await request(editing.id ? `/api/departments/${editing.id}` : '/api/departments', { method: editing.id ? 'PUT' : 'POST', body: JSON.stringify(body) }); setEditing(null); setError(''); load(); } catch (err) { setError(err.message); } }}><h2>{editing.id ? 'Edit' : 'Add'} department</h2><label>Name<input name="department_name" defaultValue={editing.department_name || ''} required /></label><label>Description<textarea name="description" defaultValue={editing.description || ''} /></label><div className="actions"><button type="button" className="muted" onClick={() => setEditing(null)}>Cancel</button><button>Save</button></div></form></div>}</>; }

createRoot(document.getElementById('root')).render(<App />);
