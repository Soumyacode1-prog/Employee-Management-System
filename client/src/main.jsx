import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Command,
  Eye,
  EyeOff,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './styles.css';

const request = async (url, options = {}) => {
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
};
const today = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
}).format(new Date());
const initials = (name = '') =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
const colors = ['#105c49', '#19866b', '#8c6f46', '#5c7694', '#9c5965', '#6d5b99'];
function Logo() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <Command size={18} />
      </span>
      <span>
        Team<span>Desk</span>
      </span>
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onLogin(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="login-shell">
      <section className="login-panel">
        <Logo />
        <div className="login-copy">
          <p className="eyebrow">THE PEOPLE OPERATING SYSTEM</p>
          <h1>
            Welcome back to your <em>best work.</em>
          </h1>
          <p>Manage your people, keep teams aligned, and make every day at work count.</p>
        </div>
        <form className="login-form" onSubmit={submit}>
          <Field
            name="email"
            label="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={Mail}
            required
            type="email"
            placeholder="you@company.com"
          />
          <label>
            Password
            <div className="input-wrap">
              <ShieldCheck size={17} />
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
              <button type="button" className="icon-button" onClick={() => setShow(!show)}>
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          {error && <div className="form-error">{error}</div>}
          <button className="primary full" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner" /> Signing in...
              </>
            ) : (
              <>
                Sign in <ChevronRight size={17} />
              </>
            )}
          </button>
        </form>
        <p className="login-foot">Secure access to your TeamDesk workspace</p>
      </section>
      <section className="login-art">
        <div className="art-glow glow-one" />
        <div className="art-glow glow-two" />
        <div className="art-grid" />
        <div className="art-copy">
          <p className="eyebrow light">TEAMDESK</p>
          <h2>Keep your people work moving.</h2>
          <p>A clear, dependable home for employee records, departments, and the work behind your team.</p>
        </div>
        <div className="glass-note note-one">
          <span className="mini-avatar"><Users size={13} /></span>
          <div>
            <b>People directory</b>
            <small>One place for your team</small>
          </div>
          <Check size={16} />
        </div>
        <div className="glass-note note-two">
          <BriefcaseBusiness size={19} />
          <div>
            <b>TeamDesk</b>
            <small>Simple people operations</small>
          </div>
        </div>
      </section>
    </div>
  );
}

function Sidebar({ page, setPage, user, onLogout, open, close }) {
  const items = [
    ['dashboard', 'Dashboard', LayoutDashboard],
    ['employees', 'Employees', Users],
    ['departments', 'Departments', Building2],
  ];
  return (
    <>
      <div className={`drawer-backdrop ${open ? 'show' : ''}`} onClick={close} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="side-top">
          <Logo />
          <button className="mobile-close icon-button" onClick={close}>
            <X size={19} />
          </button>
        </div>
        <p className="side-label">WORKSPACE</p>
        <nav>
          {items.map(([key, label, Icon]) => (
            <button
              key={key}
              className={page === key ? 'nav-item active' : 'nav-item'}
              onClick={() => {
                setPage(key);
                close();
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-card">
            <BriefcaseBusiness size={16} />
            <div>
              <b>TeamDesk workspace</b>
              <small>{user.role || 'Administrator'} access</small>
            </div>
          </div>
          <div className="profile">
            <span className="avatar">{initials(user.name)}</span>
            <div>
              <b>{user.name}</b>
              <small>{user.role || 'Administrator'}</small>
            </div>
            <button className="icon-button" onClick={onLogout}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
function Header({ page, user, onMenu }) {
  const labels = {
    dashboard: 'Overview',
    employees: 'People directory',
    departments: 'Organizational units',
  };
  return (
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={onMenu}>
        <Menu size={21} />
      </button>
      <div>
        <div className="breadcrumbs">
          Workspace <ChevronRight size={13} />
          <b>{labels[page]}</b>
        </div>
        <h1>{labels[page]}</h1>
      </div>
      <div className="top-actions">
        <span className="date-chip">
          <CalendarDays size={15} /> {today}
        </span>
        <div className="user-chip">
          <span className="avatar small">{initials(user.name)}</span>
          <div>
            <b>{user.name}</b>
            <small>{user.role || 'Administrator'}</small>
          </div>
        </div>
      </div>
    </header>
  );
}
function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={20} />
      </div>
      <div className="stat-meta">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>
          <i /> Current workspace data
        </small>
      </div>
    </div>
  );
}

function Dashboard({ user, goEmployees, onAdd }) {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState('');
  const load = async () => {
    try {
      setError('');
      const [s, a] = await Promise.all([
        request('/api/dashboard/stats'),
        request('/api/dashboard/analytics'),
      ]);
      setStats(s);
      setAnalytics(a);
    } catch (err) {
      setError(err.message);
    }
  };
  useEffect(() => {
    load();
  }, []);
  if (error) return <ErrorState message={error} retry={load} />;
  if (!stats || !analytics) return <PageLoader />;
  return (
    <div className="page-content">
      <section className="welcome-banner">
        <div>
          <p className="eyebrow light">{today.toUpperCase()}</p>
          <h2>Good to see you, {user.name.split(' ')[0]}.</h2>
          <p>Here’s what’s happening across your team today.</p>
          <button className="light-button" onClick={onAdd}>
            <Plus size={16} /> Add employee
          </button>
        </div>
        <div className="banner-art">
          <div className="leaf leaf-a" />
          <div className="leaf leaf-b" />
          <div className="leaf leaf-c" />
          <div className="orb" />
        </div>
      </section>
      <div className="stats-grid">
        <StatCard icon={Users} label="Total employees" value={stats.total_employees} tone="mint" />
        <StatCard
          icon={Check}
          label="Active employees"
          value={stats.active_employees}
          tone="green"
        />
        <StatCard
          icon={Clock3}
          label="Inactive employees"
          value={stats.inactive_employees}
          tone="amber"
        />
        <StatCard
          icon={Building2}
          label="Departments"
          value={stats.total_departments}
          tone="blue"
        />
      </div>
      <div className="analytics-grid">
        <section className="panel chart-panel">
          <PanelTitle eyebrow="TEAM DISTRIBUTION" title="Employees by department" />
          <ResponsiveContainer width="100%" height={255}>
            <BarChart
              data={analytics.byDepartment}
              margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8efeb" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#71817b' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#71817b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={{ border: '1px solid #e4ebe7', borderRadius: 12 }} />
              <Bar dataKey="employees" fill="#19866b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="panel chart-panel donut-panel">
          <PanelTitle eyebrow="WORKFORCE MIX" title="Employee status" />
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height={190}>
              <PieChart>
                <Pie
                  data={analytics.byStatus}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {analytics.byStatus.map((entry, index) => (
                    <Cell key={entry.name} fill={index ? '#c8ddd5' : '#105c49'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <b>{stats.total_employees}</b>
              <span>Total</span>
            </div>
          </div>
          <div className="legend">
            {analytics.byStatus.map((entry, index) => (
              <span key={entry.name}>
                <i style={{ background: index ? '#c8ddd5' : '#105c49' }} />
                {entry.name}
                <b>{entry.value}</b>
              </span>
            ))}
          </div>
        </section>
      </div>
      {analytics.hiringTrend?.length > 1 && (
        <section className="panel chart-panel">
          <PanelTitle eyebrow="HIRING ACTIVITY" title="Joining trend" />
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={analytics.hiringTrend} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8efeb" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#71817b' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#71817b' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Line type="monotone" dataKey="employees" stroke="#105c49" strokeWidth={3} dot={{ fill: '#19866b', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </section>
      )}
      <section className="panel recent-panel">
        <PanelTitle
          eyebrow="PEOPLE DIRECTORY"
          title="Recently added employees"
          action={
            <button className="text-button" onClick={goEmployees}>
              View all employees <ChevronRight size={15} />
            </button>
          }
        />
          <EmployeeTable rows={stats.recent_employees} onView={goEmployees} />
      </section>
    </div>
  );
}
function PanelTitle({ eyebrow, title, action }) {
  return (
    <div className="panel-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h3>{title}</h3>
      </div>
      {action}
    </div>
  );
}
function EmployeeTable({ rows = [], compact = false, actions, onView }) {
  return (
    <div className="table-scroll">
      <table className={compact ? 'employee-table compact' : 'employee-table'}>
        <thead>
          <tr>
            <th>Employee</th>
            <th>Department</th>
            <th>Designation</th>
            {!compact && <th>Joining date</th>}
            <th>Status</th>
            {actions && <th />}
          </tr>
        </thead>
        <tbody>
          {rows.map((employee) => (
            <tr key={employee.id} onClick={() => onView && onView(employee)}>
              <td>
                <div className="employee-cell">
                  <span
                    className="avatar"
                    style={{
                      background: `${colors[employee.id % colors.length]}18`,
                      color: colors[employee.id % colors.length],
                    }}
                  >
                    {initials(employee.name)}
                  </span>
                  <div>
                    <b>{employee.name}</b>
                    <small>{employee.email}</small>
                  </div>
                </div>
              </td>
              <td>{employee.department_name || '—'}</td>
              <td>{employee.designation || '—'}</td>
              {!compact && (
                <td>
                  {employee.joining_date
                    ? new Date(employee.joining_date).toLocaleDateString('en-GB')
                    : '—'}
                </td>
              )}
              <td>
                <span className={`status ${employee.status?.toLowerCase()}`}>
                  {employee.status}
                </span>
              </td>
              {actions && <td onClick={(e) => e.stopPropagation()}>{actions(employee)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Employees({ initialDepartment = '', openDetails, onAdd, refreshKey = 0 }) {
  const [result, setResult] = useState({ data: [], totalPages: 1, total: 0 });
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    department_id: initialDepartment,
    page: 1,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [menu, setMenu] = useState(null);
  const load = () => {
    setLoading(true);
    request(
      `/api/employees?search=${encodeURIComponent(filters.search)}&status=${filters.status}&department_id=${filters.department_id}&page=${filters.page}&limit=8`
    )
      .then((data) =>
        setResult({
          data: Array.isArray(data.data) ? data.data : [],
          totalPages: Number(data.totalPages) || 1,
          total: Number(data.total) || 0,
        })
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    request('/api/departments')
      .then(setDepartments)
      .catch((err) => setError(err.message));
  }, [refreshKey]);
  useEffect(() => {
    const timer = setTimeout(load, filters.search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [filters.search, filters.status, filters.department_id, filters.page, refreshKey]);
  const clear = () => setFilters({ search: '', status: '', department_id: '', page: 1 });
  const remove = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    try {
      await request(`/api/employees/${id}`, { method: 'DELETE' });
      setMenu(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <div className="page-content">
      <div className="page-intro">
        <div>
          <p className="eyebrow">PEOPLE DIRECTORY</p>
          <h2>
            Employees <span>{result.total}</span>
          </h2>
          <p>Keep your team information organized and accessible.</p>
        </div>
        <button className="primary" onClick={onAdd}>
          <Plus size={17} /> Add employee
        </button>
      </div>
      <section className="panel directory-panel">
        <div className="filters">
          <div className="search-wrap">
            <Search size={17} />
            <input
              placeholder="Search by name or email"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            />
          </div>
          <select
            value={filters.department_id}
            onChange={(e) => setFilters({ ...filters, department_id: e.target.value, page: 1 })}
          >
            <option value="">All departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.department_name}
              </option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
          >
            <option value="">All statuses</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
          {(filters.search || filters.status || filters.department_id) && (
            <button className="clear-button" onClick={clear}>
              Clear filters
            </button>
          )}
        </div>
        {error ? (
          <ErrorState
            message={error}
            retry={() => {
              setError('');
              load();
            }}
          />
        ) : loading ? (
          <TableSkeleton />
        ) : result.data.length ? (
          <>
            <EmployeeTable
              rows={result.data}
              onView={openDetails}
              actions={(employee) => (
                <div className="menu-wrap">
                  <button
                    className="icon-button"
                    onClick={() => setMenu(menu === employee.id ? null : employee.id)}
                  >
                    <MoreHorizontal size={18} />
                  </button>
                  {menu === employee.id && (
                    <div className="action-menu">
                      <button onClick={() => openDetails(employee)}>
                        <Eye size={14} /> View
                      </button>
                      <button
                        onClick={() => {
                          setEditing(employee);
                          setMenu(null);
                        }}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button className="danger-text" onClick={() => remove(employee.id)}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            />
            <Pagination
              page={filters.page}
              totalPages={result.totalPages}
              setPage={(page) => setFilters({ ...filters, page })}
            />
          </>
        ) : (
          <EmptyState
            icon={Users}
            title="No employees found"
            text="Try adjusting your filters or add your first team member."
            action={onAdd}
            actionText="Add employee"
          />
        )}
      </section>
      {editing && (
        <EmployeeForm
          employee={editing}
          departments={departments}
          close={() => setEditing(null)}
          saved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function Departments({ onViewEmployees, onAdd, refreshKey = 0 }) {
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = () => {
    setLoading(true);
    request('/api/departments')
      .then(setRows)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, [refreshKey]);
  return (
    <div className="page-content">
      <div className="page-intro">
        <div>
          <p className="eyebrow">ORGANIZATION</p>
          <h2>
            Departments <span>{rows.length}</span>
          </h2>
          <p>Give every team a clear home to do their best work.</p>
        </div>
        <button className="primary" onClick={onAdd}>
          <Plus size={17} /> Add department
        </button>
      </div>
      {error ? (
        <ErrorState message={error} retry={load} />
      ) : loading ? (
        <CardsSkeleton />
      ) : rows.length ? (
        <div className="department-grid">
          {rows.map((row, index) => (
            <DepartmentCard
              key={row.id}
              row={row}
              index={index}
              onEdit={() => setEditing(row)}
              onView={() => onViewEmployees(row.id)}
              onDelete={async () => {
                if (window.confirm(`Delete ${row.department_name}?`)) {
                  try {
                    await request(`/api/departments/${row.id}`, { method: 'DELETE' });
                    load();
                  } catch (e) {
                    setError(e.message);
                  }
                }
              }}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Building2}
          title="No departments yet"
          text="Create departments to organize your growing team."
          action={onAdd}
          actionText="Add department"
        />
      )}
      {editing && (
        <DepartmentForm
          editing={editing}
          close={() => setEditing(null)}
          saved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}
function DepartmentCard({ row, index, onEdit, onView, onDelete }) {
  const Icon = [Building2, BriefcaseBusiness, Activity, ShieldCheck, CircleDollarSign][index % 5];
  return (
    <article className="department-card">
      <div className="dept-card-top">
        <span
          className="dept-icon"
          style={{
            color: colors[index % colors.length],
            background: `${colors[index % colors.length]}14`,
          }}
        >
          <Icon size={20} />
        </span>
        <button className="icon-button" onClick={onEdit}>
          <Pencil size={16} />
        </button>
      </div>
      <h3>{row.department_name}</h3>
      <p>{row.description || 'A focused team building what matters most.'}</p>
      <div className="dept-count">
        <b>{row.employee_count}</b>
        <span>{row.employee_count === 1 ? 'employee' : 'employees'}</span>
      </div>
      <div className="dept-actions">
        <button className="text-button" onClick={onView}>
          View employees <ChevronRight size={14} />
        </button>
        <button className="icon-button danger-icon" onClick={onDelete}>
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}

function EmployeeForm({ employee, departments, close, saved }) {
  const [form, setForm] = useState({ status: 'Active', ...employee });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.phone && !/^[+\d][\d\s()-]{7,}$/.test(form.phone))
      return setError('Please enter a valid phone number.');
    if (Number(form.salary) < 0) return setError('Salary cannot be negative.');
    setSaving(true);
    try {
      await request(form.id ? `/api/employees/${form.id}` : '/api/employees', {
        method: form.id ? 'PUT' : 'POST',
        body: JSON.stringify(form),
      });
      saved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="overlay">
      <form className="modal drawer-modal" onSubmit={submit}>
        <div className="modal-head">
          <div>
            <p className="eyebrow">TEAM MEMBER</p>
            <h2>{form.id ? 'Edit employee' : 'Add employee'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={close}>
            <X size={19} />
          </button>
        </div>
        <p className="form-section-title">Personal information</p>
        <div className="form-grid">
          <Field
            name="name"
            label="Full name"
            value={form.name}
            onChange={change}
            icon={UserRound}
            required
          />
          <Field
            name="email"
            label="Email address"
            type="email"
            value={form.email}
            onChange={change}
            icon={Mail}
            required
          />
          <Field
            name="phone"
            label="Phone number"
            value={form.phone}
            onChange={change}
            icon={Phone}
            required
          />
        </div>
        <p className="form-section-title">Employment information</p>
        <div className="form-grid">
          <Field
            name="designation"
            label="Designation"
            value={form.designation}
            onChange={change}
            icon={BriefcaseBusiness}
            required
          />
          <label>
            Department
            <select
              name="department_id"
              value={form.department_id || ''}
              onChange={change}
              required
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.department_name}
                </option>
              ))}
            </select>
          </label>
          <Field
            name="joining_date"
            label="Joining date"
            type="date"
            value={form.joining_date ? form.joining_date.slice(0, 10) : ''}
            onChange={change}
            icon={CalendarDays}
            required
          />
          <Field
            name="salary"
            label="Annual salary"
            type="number"
            min="0"
            value={form.salary}
            onChange={change}
            icon={CircleDollarSign}
            required
          />
          <label>
            Status
            <select name="status" value={form.status || 'Active'} onChange={change}>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </label>
        </div>
        {error && <div className="form-error">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={close}>
            Cancel
          </button>
          <button className="primary" disabled={saving}>
            {saving ? (
              <>
                <span className="spinner" /> Saving...
              </>
            ) : (
              <>
                <Check size={16} /> Save employee
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
function Field({
  name,
  label,
  type = 'text',
  value = '',
  onChange,
  icon: Icon,
  required,
  min,
  placeholder,
}) {
  return (
    <label>
      {label}
      <div className="input-wrap">
        {Icon && <Icon size={16} />}
        <input
          name={name}
          type={type}
          value={value || ''}
          onChange={onChange}
          required={required}
          min={min}
          placeholder={placeholder}
        />
      </div>
    </label>
  );
}
function DepartmentForm({ editing, close, saved }) {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const body = Object.fromEntries(new FormData(e.target));
    try {
      await request(editing.id ? `/api/departments/${editing.id}` : '/api/departments', {
        method: editing.id ? 'PUT' : 'POST',
        body: JSON.stringify(body),
      });
      saved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="overlay">
      <form className="modal small-modal" onSubmit={submit}>
        <div className="modal-head">
          <div>
            <p className="eyebrow">ORGANIZATION</p>
            <h2>{editing.id ? 'Edit department' : 'Add department'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={close}>
            <X size={19} />
          </button>
        </div>
        <label>
          Department name
          <input name="department_name" defaultValue={editing.department_name || ''} required />
        </label>
        <label>
          Description
          <textarea name="description" defaultValue={editing.description || ''} />
        </label>
        {error && <div className="form-error">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={close}>
            Cancel
          </button>
          <button className="primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save department'}
          </button>
        </div>
      </form>
    </div>
  );
}
function EmployeeDetails({ employee, close, edit }) {
  return (
    <div className="overlay details-overlay" onClick={close}>
      <aside className="details-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <p className="eyebrow">EMPLOYEE PROFILE</p>
          <button className="icon-button" onClick={close}>
            <X size={19} />
          </button>
        </div>
        <div className="profile-hero">
          <span className="avatar large">{initials(employee.name)}</span>
          <h2>{employee.name}</h2>
          <p>{employee.designation}</p>
          <span className={`status ${employee.status?.toLowerCase()}`}>{employee.status}</span>
        </div>
        <div className="detail-list">
          <Detail icon={Building2} label="Department" value={employee.department_name || '—'} />
          <Detail icon={Mail} label="Email" value={employee.email} />
          <Detail icon={Phone} label="Phone" value={employee.phone || '—'} />
          <Detail
            icon={CalendarDays}
            label="Joining date"
            value={
              employee.joining_date
                ? new Date(employee.joining_date).toLocaleDateString('en-GB')
                : '—'
            }
          />
          <Detail
            icon={CircleDollarSign}
            label="Annual salary"
            value={employee.salary ? `₹${Number(employee.salary).toLocaleString('en-IN')}` : '—'}
          />
        </div>
        <button className="primary full" onClick={() => edit(employee)}>
          <Pencil size={16} /> Edit employee
        </button>
      </aside>
    </div>
  );
}
function Detail({ icon: Icon, label, value }) {
  return (
    <div className="detail">
      <span className="detail-icon">
        <Icon size={16} />
      </span>
      <div>
        <small>{label}</small>
        <b>{value}</b>
      </div>
    </div>
  );
}
function Pagination({ page, totalPages, setPage }) {
  return (
    <div className="pagination">
      <span>
        Page {page} of {totalPages}
      </span>
      <button className="icon-button" disabled={page <= 1} onClick={() => setPage(page - 1)}>
        <ChevronLeft size={17} />
      </button>
      <button
        className="icon-button"
        disabled={page >= totalPages}
        onClick={() => setPage(page + 1)}
      >
        <ChevronRight size={17} />
      </button>
    </div>
  );
}
function EmptyState({ icon: Icon, title, text, action, actionText }) {
  return (
    <div className="empty-state">
      <span>
        <Icon size={28} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <button className="primary" onClick={action}>
          <Plus size={16} /> {actionText}
        </button>
      )}
    </div>
  );
}
function PageLoader() {
  return (
    <div className="loading-page">
      <RefreshCw className="spin" size={22} /> Loading workspace...
    </div>
  );
}
function TableSkeleton() {
  return (
    <div className="skeleton-table">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i}>
          <span />
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}
function CardsSkeleton() {
  return (
    <div className="department-grid">
      {[1, 2, 3].map((i) => (
        <div className="skeleton-card" key={i} />
      ))}
    </div>
  );
}
function ErrorState({ message, retry }) {
  return (
    <div className="error-state">
      <span>
        <RefreshCw size={19} />
      </span>
      <h3>We couldn’t load this view</h3>
      <p>{message}</p>
      <button className="secondary" onClick={retry}>
        Try again
      </button>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [mobileNav, setMobileNav] = useState(false);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [employeeDepartments, setEmployeeDepartments] = useState([]);
  useEffect(() => {
    request('/api/auth/me')
      .then(setUser)
      .catch(() => {});
    request('/api/departments')
      .then(setEmployeeDepartments)
      .catch(() => {});
  }, []);
  if (!user) return <Login onLogin={setUser} />;
  const logout = async () => {
    await request('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };
  const addEmployee = () => setModal('employee');
  const openDetails = (employee) => setSelected(employee);
  const closeModal = () => setModal(null);
  const goEmployees = (departmentId = '') => {
    setSelected(null);
    setPage('employees');
    setModal(departmentId ? { departmentId } : null);
  };
  const saved = () => {
    closeModal();
    setRefreshKey((key) => key + 1);
    request('/api/departments')
      .then(setEmployeeDepartments)
      .catch(() => {});
  };
  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        setPage={(next) => {
          setPage(next);
          setSelected(null);
        }}
        user={user}
        onLogout={logout}
        open={mobileNav}
        close={() => setMobileNav(false)}
      />
      <main className="main">
        <Header page={page} user={user} onMenu={() => setMobileNav(true)} />
        {page === 'dashboard' && (
          <Dashboard user={user} goEmployees={() => setPage('employees')} onAdd={addEmployee} />
        )}
        {page === 'employees' && (
          <Employees
            initialDepartment={modal?.departmentId || ''}
            openDetails={openDetails}
            onAdd={addEmployee}
            refreshKey={refreshKey}
          />
        )}
        {page === 'departments' && (
          <Departments
            onViewEmployees={goEmployees}
            onAdd={() => setModal('department')}
            refreshKey={refreshKey}
          />
        )}
        {modal === 'employee' && (
          <EmployeeForm
            employee={{ status: 'Active' }}
            departments={employeeDepartments}
            close={closeModal}
            saved={saved}
          />
        )}
        {modal === 'department' && <DepartmentForm editing={{}} close={closeModal} saved={saved} />}
        {selected && (
          <EmployeeDetails
            employee={selected}
            close={() => setSelected(null)}
            edit={(employee) => {
              setSelected(null);
              setModal({ type: 'employee-edit', employee });
            }}
          />
        )}
        {modal?.type === 'employee-edit' && (
          <EmployeeForm
            employee={modal.employee}
            departments={employeeDepartments}
            close={closeModal}
            saved={saved}
          />
        )}
      </main>
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
