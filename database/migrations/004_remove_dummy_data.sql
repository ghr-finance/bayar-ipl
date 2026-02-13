-- Remove dummy data inserted by 002_environmental_management.sql

-- Remove dummy members
DELETE FROM members 
WHERE member_code IN ('MBR001', 'MBR002', 'MBR003', 'MBR004', 'MBR005');

-- Remove dummy employees
DELETE FROM employees 
WHERE employee_code IN ('EMP001', 'EMP002', 'EMP003', 'EMP004');
