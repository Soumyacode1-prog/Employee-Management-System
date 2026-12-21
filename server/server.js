const express = require("express"),
  path = require("path"),
  fs = require("fs"),
  bcrypt = require("bcryptjs"),
  jwt = require("jsonwebtoken"),
  cookieParser = require("cookie-parser"),
  dotenv = require("dotenv");
const { createDatabase } = require('./src/config/database');
const authMiddleware = require('./src/middleware/auth');
const { setPool } = require('./src/models/db');
const employeeRoutes = require('./src/routes/employeeRoutes');
const departmentRoutes = require('./src/routes/departmentRoutes');
dotenv.config({ path: path.join(__dirname, ".env") });
const app = express();
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  req.cookies = Object.fromEntries(
    (req.headers.cookie || "")
      .split(";")
      .filter(Boolean)
      .map((x) => x.trim().split("=")),
  );
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
const pool = createDatabase();
setPool(pool);
const q = (t, p = []) => pool.query(t, p);
const secret = process.env.JWT_SECRET || "local-development-secret";
const auth = authMiddleware;
let initialization;
const ensureInitialized = () => {
  if (!initialization) initialization = start();
  return initialization;
};
app.use(async (_, res, next) => {
  try {
    await ensureInitialized();
    next();
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
// MVC feature routes are mounted before the legacy handlers below.
// They preserve the existing /api contract while moving CRUD logic into models/controllers.
app.use('/api/employees', employeeRoutes);
app.use('/api/departments', departmentRoutes);
app.post("/api/auth/login", async (req, res) => {
  try {
    const r = await q("SELECT * FROM users WHERE LOWER(email)=LOWER($1)", [
      req.body.email,
    ]);
    if (
      !r.rowCount ||
      (!(await bcrypt.compare(req.body.password, r.rows[0].password)) &&
        r.rows[0].password !== req.body.password)
    )
      return res.status(401).json({ error: "Invalid email or password" });
    const u = r.rows[0],
      user = { id: u.id, name: u.name, email: u.email, role: u.role };
    const token = jwt.sign(user, secret, { expiresIn: "8h" });
    res.setHeader(
      "Set-Cookie",
      "token=" + token + "; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800",
    );
    res.json({ token, user });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
app.post("/api/auth/logout", (req, res) => {
  res.setHeader(
    "Set-Cookie",
    "token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
  );
  res.json({ message: "Logged out" });
});
app.get("/api/auth/me", auth, async (req, res) => res.json(req.user));
app.get("/api/dashboard/stats", auth, async (_, res) => {
  try {
    const r = await q(
      "SELECT (SELECT count(*) FROM employees) total_employees,(SELECT count(*) FROM employees WHERE status='Active') active_employees,(SELECT count(*) FROM employees WHERE status='Inactive') inactive_employees,(SELECT count(*) FROM departments) total_departments",
    );
    const recent = await q(
      "SELECT e.*,d.department_name FROM employees e LEFT JOIN departments d ON d.id=e.department_id ORDER BY e.created_at DESC LIMIT 5",
    );
    res.json({ ...r.rows[0], recent_employees: recent.rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
app.get("/api/dashboard/analytics", auth, async (_, res) => {
  try {
    const byDepartment = await q(
      "SELECT d.department_name AS name, COUNT(e.id)::int AS employees FROM departments d LEFT JOIN employees e ON e.department_id=d.id GROUP BY d.id ORDER BY employees DESC, d.department_name",
    );
    const byStatus = await q(
      "SELECT status AS name, COUNT(*)::int AS value FROM employees GROUP BY status ORDER BY status",
    );
    const hiringTrend = await q(
      "SELECT TO_CHAR(DATE_TRUNC('month', joining_date), 'Mon YYYY') AS month, DATE_TRUNC('month', joining_date) AS sort_date, COUNT(*)::int AS employees FROM employees GROUP BY sort_date ORDER BY sort_date DESC LIMIT 8",
    );
    res.json({
      byDepartment: byDepartment.rows,
      byStatus: byStatus.rows,
      hiringTrend: hiringTrend.rows.reverse(),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
app.get("/api/employees", auth, async (req, res) => {
  try {
    const {
      search = "",
      department_id,
      status,
      sort = "joining_date",
      order = "DESC",
      page = 1,
      limit = 10,
    } = req.query;
    let w = [],
      p = [];
    if (search) {
      p.push("%" + search + "%");
      w.push(`(LOWER(e.name) LIKE LOWER($${p.length}) OR LOWER(e.email) LIKE LOWER($${p.length}))`);
    }
    if (department_id) {
      p.push(department_id);
      w.push(`e.department_id=$${p.length}`);
    }
    if (status) {
      p.push(status);
      w.push(`e.status=$${p.length}`);
    }
    const where = w.length ? "WHERE " + w.join(" AND ") : "";
    const safeSort = ["name", "joining_date", "salary", "created_at"].includes(
      sort,
    )
      ? sort
      : "joining_date";
    const safeOrder = order.toUpperCase() === "ASC" ? "ASC" : "DESC";
    p.push(+limit);
    p.push((+page - 1) * +limit);
    const r = await q(
      `SELECT e.*,d.department_name FROM employees e LEFT JOIN departments d ON d.id=e.department_id ${where} ORDER BY e.${safeSort} ${safeOrder} LIMIT $${p.length - 1} OFFSET $${p.length}`,
      p,
    );
    const c = await q(
      `SELECT count(*) FROM employees e ${where}`,
      p.slice(0, -2),
    );
    res.json({
      data: r.rows,
      total: +c.rows[0].count,
      page: +page,
      limit: +limit,
      totalPages: Math.ceil(+c.rows[0].count / +limit),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
app.get("/api/employees/:id", auth, async (req, res) => {
  try {
    const r = await q(
      "SELECT e.*,d.department_name FROM employees e LEFT JOIN departments d ON d.id=e.department_id WHERE e.id=$1",
      [req.params.id],
    );
    if (!r.rowCount)
      return res.status(404).json({ error: "Employee not found" });
    res.json(r.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
app.post("/api/employees", auth, async (req, res) => {
  try {
    const x = req.body;
    if (!x.name || !x.email)
      return res.status(400).json({ error: "Name and email are required" });
    const r = await q(
      "INSERT INTO employees(name,email,phone,department_id,designation,joining_date,salary,status) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *",
      [
        x.name,
        x.email,
        x.phone || "",
        x.department_id || null,
        x.designation || "",
        x.joining_date || new Date(),
        x.salary || 0,
        x.status || "Active",
      ],
    );
    res.status(201).json(r.rows[0]);
  } catch (e) {
    res.status(400).json({ error: e.detail || e.message });
  }
});
app.put("/api/employees/:id", auth, async (req, res) => {
  try {
    const x = req.body,
      r = await q(
        "UPDATE employees SET name=$1,email=$2,phone=$3,department_id=$4,designation=$5,joining_date=$6,salary=$7,status=$8 WHERE id=$9 RETURNING *",
        [
          x.name,
          x.email,
          x.phone || "",
          x.department_id || null,
          x.designation || "",
          x.joining_date,
          x.salary || 0,
          x.status || "Active",
          req.params.id,
        ],
      );
    res.json(r.rows[0]);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.delete("/api/employees/:id", auth, async (req, res) => {
  try {
    await q("DELETE FROM employees WHERE id=$1", [req.params.id]);
    res.json({ message: "Employee deleted" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
app.get("/api/departments", auth, async (_, res) => {
  try {
    res.json(
      (
        await q(
          "SELECT d.*,count(e.id)::int employee_count FROM departments d LEFT JOIN employees e ON e.department_id=d.id GROUP BY d.id ORDER BY d.department_name",
        )
      ).rows,
    );
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
app.post("/api/departments", auth, async (req, res) => {
  try {
    const r = await q(
      "INSERT INTO departments(department_name,description) VALUES($1,$2) RETURNING *",
      [req.body.department_name, req.body.description || ""],
    );
    res.status(201).json(r.rows[0]);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.put("/api/departments/:id", auth, async (req, res) => {
  try {
    const r = await q(
      "UPDATE departments SET department_name=$1,description=$2 WHERE id=$3 RETURNING *",
      [req.body.department_name, req.body.description || "", req.params.id],
    );
    res.json(r.rows[0]);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.delete("/api/departments/:id", auth, async (req, res) => {
  try {
    await q("DELETE FROM departments WHERE id=$1", [req.params.id]);
    res.json({ message: "Department deleted" });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.get("/api/departments/:id/employees", auth, async (req, res) => {
  try {
    const r = await q(
      "SELECT e.*,d.department_name FROM employees e JOIN departments d ON d.id=e.department_id WHERE d.id=$1 ORDER BY e.name",
      [req.params.id],
    );
    res.json(r.rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
app.get("/api/health", async (_, res) => {
  try {
    await q("SELECT 1");
    res.json({ ok: true, local_database: process.env.DB_HOST || "localhost" });
  } catch (e) {
    res.status(503).json({ ok: false, error: "Local PostgreSQL unavailable" });
  }
});
app.get("*", (_, res) =>
  res.sendFile(path.join(__dirname, "public/index.html")),
);
async function start() {
  // Create all tables before running migrations that reference them.
  await q(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));

  await pool
    .query(
      "ALTER TABLE employees ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP",
    )
    .catch((error) => {
      if (error.code !== "42P01") throw error;
    });
  const demoDepartments = [
    ["Engineering", "Builds and maintains the product"],
    ["Design", "Product and visual design"],
    ["Finance", "Accounts and financial planning"],
    ["Human Resources", "People and culture operations"],
    ["Marketing", "Brand and customer growth"],
    ["Operations", "Day-to-day business operations"],
  ];
  for (const department of demoDepartments) {
    await q(
      "INSERT INTO departments(department_name,description) SELECT $1::varchar, $2::text WHERE NOT EXISTS (SELECT 1 FROM departments WHERE LOWER(department_name)=LOWER($1::varchar))",
      department,
    );
    await q(
      "UPDATE departments SET description=$2::text WHERE LOWER(department_name)=LOWER($1::varchar)",
      department,
    );
  }
  const demoEmployees = [
    [
      "Aarav Sharma",
      "aarav.sharma@example.com",
      "9876500001",
      "Engineering",
      "Software Engineer",
      "2023-01-12",
      85000,
      "Active",
    ],
    [
      "Ananya Iyer",
      "ananya.iyer@example.com",
      "9876500002",
      "Design",
      "UI Designer",
      "2022-08-05",
      72000,
      "Active",
    ],
    [
      "Rohan Mehta",
      "rohan.mehta@example.com",
      "9876500003",
      "Finance",
      "Finance Analyst",
      "2021-11-18",
      68000,
      "Active",
    ],
    [
      "Priya Nair",
      "priya.nair@example.com",
      "9876500004",
      "Human Resources",
      "HR Executive",
      "2023-03-20",
      60000,
      "Active",
    ],
    [
      "Vikram Singh",
      "vikram.singh@example.com",
      "9876500005",
      "Operations",
      "Operations Manager",
      "2020-06-15",
      95000,
      "Active",
    ],
    [
      "Ishita Rao",
      "ishita.rao@example.com",
      "9876500006",
      "Marketing",
      "Marketing Specialist",
      "2022-02-10",
      70000,
      "Inactive",
    ],
  ];
  for (const employee of demoEmployees) {
    await q(
      "INSERT INTO employees(name,email,phone,department_id,designation,joining_date,salary,status) SELECT $1::varchar,$2::varchar,$3::varchar,id,$5::varchar,$6::date,$7::numeric,$8::varchar FROM departments WHERE LOWER(department_name)=LOWER($4::varchar) AND NOT EXISTS (SELECT 1 FROM employees WHERE LOWER(email)=LOWER($2::varchar))",
      employee,
    );
    await q(
      "UPDATE employees SET name=$1::varchar,phone=$3::varchar,department_id=(SELECT id FROM departments WHERE LOWER(department_name)=LOWER($4::varchar)),designation=$5::varchar,joining_date=$6::date,salary=$7::numeric,status=$8::varchar WHERE LOWER(email)=LOWER($2::varchar)",
      employee,
    );
  }
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  await pool.query(
    `INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO UPDATE SET password=EXCLUDED.password, name=EXCLUDED.name, role=EXCLUDED.role`,
    [
      "Administrator",
      adminEmail,
      await bcrypt.hash(adminPassword, 10),
      "Admin",
    ],
  );
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}
}

if (require.main === module) {
  ensureInitialized().catch((error) => {
    console.error("Database startup failed:", error.message || error);
    process.exit(1);
  });
}

module.exports = app;
