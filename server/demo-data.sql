-- Run this in pgAdmin Query Tool while connected to your employee database.
BEGIN;
UPDATE departments SET description = v.description
FROM (VALUES
('Engineering','Builds and maintains the product'),('Human Resources','People and culture operations'),('Marketing','Brand and customer growth'),('Finance','Accounts and financial planning'),('Operations','Day-to-day business operations'),('Design','Product and visual design')
) AS v(department_name, description)
WHERE departments.department_name = v.department_name;

INSERT INTO departments (department_name, description)
SELECT v.department_name, v.description
FROM (VALUES
('Engineering','Builds and maintains the product'),('Human Resources','People and culture operations'),('Marketing','Brand and customer growth'),('Finance','Accounts and financial planning'),('Operations','Day-to-day business operations'),('Design','Product and visual design')
) AS v(department_name, description)
WHERE NOT EXISTS (SELECT 1 FROM departments d WHERE d.department_name = v.department_name);

UPDATE employees e SET name=v.name, phone=v.phone, department_id=d.id, designation=v.designation, joining_date=v.joining_date::date, salary=v.salary, status=v.status
FROM (VALUES
('Aarav Sharma','aarav.sharma@example.com','9876500001','Engineering','Software Engineer','2023-01-12',85000,'Active'),
('Ananya Iyer','ananya.iyer@example.com','9876500002','Design','UI Designer','2022-08-05',72000,'Active'),
('Rohan Mehta','rohan.mehta@example.com','9876500003','Finance','Finance Analyst','2021-11-18',68000,'Active'),
('Priya Nair','priya.nair@example.com','9876500004','Human Resources','HR Executive','2023-03-20',60000,'Active'),
('Vikram Singh','vikram.singh@example.com','9876500005','Operations','Operations Manager','2020-06-15',95000,'Active'),
('Ishita Rao','ishita.rao@example.com','9876500006','Marketing','Marketing Specialist','2022-02-10',70000,'Inactive'),
('Kabir Joshi','kabir.joshi@example.com','9876500007','Engineering','Backend Developer','2024-01-08',90000,'Active'),
('Meera Kapoor','meera.kapoor@example.com','9876500008','Design','Product Designer','2021-09-25',82000,'Active'),
('Aditya Verma','aditya.verma@example.com','9876500009','Engineering','QA Engineer','2022-05-11',65000,'Active'),
('Sanya Das','sanya.das@example.com','9876500010','Marketing','Content Manager','2023-07-03',58000,'Inactive'),
('Nikhil Bhat','nikhil.bhat@example.com','9876500011','Finance','Accountant','2020-12-01',62000,'Active'),
('Kavya Menon','kavya.menon@example.com','9876500012','Human Resources','Recruiter','2024-02-14',55000,'Active')
) AS v(name,email,phone,department,designation,joining_date,salary,status)
JOIN departments d ON d.department_name=v.department
WHERE e.email=v.email;

INSERT INTO employees (name,email,phone,department_id,designation,joining_date,salary,status)
SELECT v.name,v.email,v.phone,d.id,v.designation,v.joining_date::date,v.salary,v.status
FROM (VALUES
('Aarav Sharma','aarav.sharma@example.com','9876500001','Engineering','Software Engineer','2023-01-12',85000,'Active'),
('Ananya Iyer','ananya.iyer@example.com','9876500002','Design','UI Designer','2022-08-05',72000,'Active'),
('Rohan Mehta','rohan.mehta@example.com','9876500003','Finance','Finance Analyst','2021-11-18',68000,'Active'),
('Priya Nair','priya.nair@example.com','9876500004','Human Resources','HR Executive','2023-03-20',60000,'Active'),
('Vikram Singh','vikram.singh@example.com','9876500005','Operations','Operations Manager','2020-06-15',95000,'Active'),
('Ishita Rao','ishita.rao@example.com','9876500006','Marketing','Marketing Specialist','2022-02-10',70000,'Inactive'),
('Kabir Joshi','kabir.joshi@example.com','9876500007','Engineering','Backend Developer','2024-01-08',90000,'Active'),
('Meera Kapoor','meera.kapoor@example.com','9876500008','Design','Product Designer','2021-09-25',82000,'Active'),
('Aditya Verma','aditya.verma@example.com','9876500009','Engineering','QA Engineer','2022-05-11',65000,'Active'),
('Sanya Das','sanya.das@example.com','9876500010','Marketing','Content Manager','2023-07-03',58000,'Inactive'),
('Nikhil Bhat','nikhil.bhat@example.com','9876500011','Finance','Accountant','2020-12-01',62000,'Active'),
('Kavya Menon','kavya.menon@example.com','9876500012','Human Resources','Recruiter','2024-02-14',55000,'Active')
) AS v(name,email,phone,department,designation,joining_date,salary,status)
JOIN departments d ON d.department_name=v.department
WHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.email=v.email);
COMMIT;
