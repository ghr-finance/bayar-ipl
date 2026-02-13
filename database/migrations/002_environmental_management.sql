-- Environmental Management System Database Schema
-- Housing Complex Financial Management

-- =============================================
-- 1. MEMBERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS members (
    id SERIAL PRIMARY KEY,
    member_code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    block VARCHAR(10) NOT NULL,
    unit_number VARCHAR(10) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    join_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    monthly_dues DECIMAL(12, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_members_block ON members(block);
CREATE INDEX IF NOT EXISTS idx_members_status ON members(status);
CREATE INDEX IF NOT EXISTS idx_members_code ON members(member_code);

-- =============================================
-- 2. INCOME CATEGORIES
-- =============================================
CREATE TABLE IF NOT EXISTS income_categories (
    id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DELETE FROM income_categories;
INSERT INTO income_categories (category_name, description) VALUES
    ('Regular Income (IPL)', 'Monthly membership dues from residents (IPL)'),
    ('Donations', 'Donations from members or external parties'),
    ('Activity Fees', 'Fees for specific community activities'),
    ('Neighborhood Association Fees', 'Fees for neighborhood association (Paguyuban)'),
    ('Debt Settlement', 'Payment for previous debts'),
    ('Payment of Arrears', 'Payment of outstanding arrears');

-- =============================================
-- 3. EXPENSE CATEGORIES
-- =============================================
CREATE TABLE IF NOT EXISTS expense_categories (
    id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DELETE FROM expense_categories;
INSERT INTO expense_categories (category_name, description) VALUES
    ('Salary', 'Employee salaries including security guards and staff'),
    ('Electricity', 'Electricity bills for common areas'),
    ('Pantry', 'Security post and office pantry supplies'),
    ('Routine Operations', 'Daily operational expenses'),
    ('Facility Repairs', 'Repair and maintenance of complex facilities'),
    ('Community Activities', 'Expenses for community events and activities'),
    ('Social Assistance', 'Social help and support for residents/staff');

-- =============================================
-- 4. INCOME TRANSACTIONS
-- =============================================
CREATE TABLE IF NOT EXISTS income_transactions (
    id SERIAL PRIMARY KEY,
    transaction_code VARCHAR(30) UNIQUE NOT NULL,
    member_id INTEGER REFERENCES members(id),
    category_id INTEGER REFERENCES income_categories(id) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    payment_method VARCHAR(50) DEFAULT 'cash' CHECK (payment_method IN ('cash', 'transfer', 'check', 'other')),
    reference_number VARCHAR(100),
    notes TEXT,
    receipt_number VARCHAR(50),
    created_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_income_trans_date ON income_transactions(transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_income_trans_member ON income_transactions(member_id);
CREATE INDEX IF NOT EXISTS idx_income_trans_category ON income_transactions(category_id);

-- =============================================
-- 5. EXPENSE TRANSACTIONS
-- =============================================
CREATE TABLE IF NOT EXISTS expense_transactions (
    id SERIAL PRIMARY KEY,
    transaction_code VARCHAR(30) UNIQUE NOT NULL,
    category_id INTEGER REFERENCES expense_categories(id) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    payment_method VARCHAR(50) DEFAULT 'cash' CHECK (payment_method IN ('cash', 'transfer', 'check', 'other')),
    payee VARCHAR(255),
    reference_number VARCHAR(100),
    notes TEXT,
    receipt_number VARCHAR(50),
    approved_by VARCHAR(100),
    created_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_expense_trans_date ON expense_transactions(transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_expense_trans_category ON expense_transactions(category_id);

-- =============================================
-- 6. MEMBER PAYMENT SCHEDULE
-- =============================================
CREATE TABLE IF NOT EXISTS payment_schedule (
    id SERIAL PRIMARY KEY,
    member_id INTEGER REFERENCES members(id) NOT NULL,
    period_month INTEGER NOT NULL CHECK (period_month BETWEEN 1 AND 12),
    period_year INTEGER NOT NULL,
    amount_due DECIMAL(12, 2) NOT NULL,
    amount_paid DECIMAL(12, 2) DEFAULT 0,
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'paid', 'overdue')),
    due_date DATE NOT NULL,
    paid_date DATE,
    late_fee DECIMAL(12, 2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(member_id, period_month, period_year)
);

CREATE INDEX IF NOT EXISTS idx_payment_schedule_member ON payment_schedule(member_id);
CREATE INDEX IF NOT EXISTS idx_payment_schedule_period ON payment_schedule(period_year, period_month);
CREATE INDEX IF NOT EXISTS idx_payment_schedule_status ON payment_schedule(payment_status);

-- =============================================
-- 7. ARREARS TRACKING
-- =============================================
CREATE TABLE IF NOT EXISTS arrears (
    id SERIAL PRIMARY KEY,
    member_id INTEGER REFERENCES members(id) NOT NULL,
    total_arrears DECIMAL(12, 2) DEFAULT 0,
    months_overdue INTEGER DEFAULT 0,
    last_payment_date DATE,
    last_calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(member_id)
);

CREATE INDEX IF NOT EXISTS idx_arrears_member ON arrears(member_id);
CREATE INDEX IF NOT EXISTS idx_arrears_amount ON arrears(total_arrears DESC);

-- =============================================
-- 8. ACTIVITY BUDGETS
-- =============================================
CREATE TABLE IF NOT EXISTS activity_budgets (
    id SERIAL PRIMARY KEY,
    budget_code VARCHAR(30) UNIQUE NOT NULL,
    activity_name VARCHAR(255) NOT NULL,
    description TEXT,
    budget_year INTEGER NOT NULL,
    budget_month INTEGER CHECK (budget_month BETWEEN 1 AND 12),
    total_budget DECIMAL(12, 2) NOT NULL,
    total_spent DECIMAL(12, 2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'active', 'completed', 'cancelled')),
    start_date DATE,
    end_date DATE,
    approved_by VARCHAR(100),
    approved_at TIMESTAMP,
    created_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_budgets_year ON activity_budgets(budget_year DESC);
CREATE INDEX IF NOT EXISTS idx_budgets_status ON activity_budgets(status);

-- =============================================
-- 9. BUDGET ITEMS
-- =============================================
CREATE TABLE IF NOT EXISTS budget_items (
    id SERIAL PRIMARY KEY,
    budget_id INTEGER REFERENCES activity_budgets(id) ON DELETE CASCADE,
    item_name VARCHAR(255) NOT NULL,
    description TEXT,
    category_id INTEGER REFERENCES expense_categories(id),
    estimated_amount DECIMAL(12, 2) NOT NULL,
    actual_amount DECIMAL(12, 2) DEFAULT 0,
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(12, 2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_budget_items_budget ON budget_items(budget_id);

-- =============================================
-- 10. MONTHLY REPORTS
-- =============================================
CREATE TABLE IF NOT EXISTS monthly_reports (
    id SERIAL PRIMARY KEY,
    report_code VARCHAR(30) UNIQUE NOT NULL,
    report_month INTEGER NOT NULL CHECK (report_month BETWEEN 1 AND 12),
    report_year INTEGER NOT NULL,
    total_income DECIMAL(12, 2) DEFAULT 0,
    total_expense DECIMAL(12, 2) DEFAULT 0,
    net_balance DECIMAL(12, 2) DEFAULT 0,
    opening_balance DECIMAL(12, 2) DEFAULT 0,
    closing_balance DECIMAL(12, 2) DEFAULT 0,
    total_members INTEGER DEFAULT 0,
    members_paid INTEGER DEFAULT 0,
    members_overdue INTEGER DEFAULT 0,
    payment_rate DECIMAL(5, 2) DEFAULT 0,
    report_status VARCHAR(20) DEFAULT 'draft' CHECK (report_status IN ('draft', 'finalized', 'published')),
    generated_by VARCHAR(100),
    generated_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(report_month, report_year)
);

CREATE INDEX IF NOT EXISTS idx_monthly_reports_period ON monthly_reports(report_year DESC, report_month DESC);

-- =============================================
-- 11. EMPLOYEES
-- =============================================
CREATE TABLE IF NOT EXISTS employees (
    id SERIAL PRIMARY KEY,
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    position VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(255),
    hire_date DATE NOT NULL,
    salary DECIMAL(12, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_employees_position ON employees(position);

-- =============================================
-- 12. SALARY PAYMENTS
-- =============================================
CREATE TABLE IF NOT EXISTS salary_payments (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER REFERENCES employees(id) NOT NULL,
    expense_transaction_id INTEGER REFERENCES expense_transactions(id),
    payment_month INTEGER NOT NULL CHECK (payment_month BETWEEN 1 AND 12),
    payment_year INTEGER NOT NULL,
    base_salary DECIMAL(12, 2) NOT NULL,
    allowances DECIMAL(12, 2) DEFAULT 0,
    deductions DECIMAL(12, 2) DEFAULT 0,
    net_salary DECIMAL(12, 2) NOT NULL,
    payment_date DATE NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'transfer',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(employee_id, payment_month, payment_year)
);

CREATE INDEX IF NOT EXISTS idx_salary_payments_employee ON salary_payments(employee_id);
CREATE INDEX IF NOT EXISTS idx_salary_payments_period ON salary_payments(payment_year, payment_month);

-- =============================================
-- VIEWS FOR REPORTING
-- =============================================

-- View: Member Payment Summary
CREATE OR REPLACE VIEW v_member_payment_summary AS
SELECT 
    m.id,
    m.member_code,
    m.name,
    m.block,
    m.unit_number,
    m.monthly_dues,
    COALESCE(a.total_arrears, 0) as total_arrears,
    COALESCE(a.months_overdue, 0) as months_overdue,
    a.last_payment_date,
    m.status
FROM members m
LEFT JOIN arrears a ON m.id = a.member_id
WHERE m.status = 'active'
ORDER BY m.block, m.unit_number;

-- View: Income Summary by Category
CREATE OR REPLACE VIEW v_income_summary AS
SELECT 
    ic.category_name,
    COUNT(it.id) as transaction_count,
    COALESCE(SUM(it.amount), 0) as total_amount,
    DATE_TRUNC('month', it.transaction_date) as period
FROM income_categories ic
LEFT JOIN income_transactions it ON ic.id = it.category_id
GROUP BY ic.category_name, DATE_TRUNC('month', it.transaction_date)
ORDER BY period DESC, total_amount DESC;

-- View: Expense Summary by Category
CREATE OR REPLACE VIEW v_expense_summary AS
SELECT 
    ec.category_name,
    COUNT(et.id) as transaction_count,
    COALESCE(SUM(et.amount), 0) as total_amount,
    DATE_TRUNC('month', et.transaction_date) as period
FROM expense_categories ec
LEFT JOIN expense_transactions et ON ec.id = et.category_id
GROUP BY ec.category_name, DATE_TRUNC('month', et.transaction_date)
ORDER BY period DESC, total_amount DESC;

-- View: Budget vs Actual
CREATE OR REPLACE VIEW v_budget_vs_actual AS
SELECT 
    ab.budget_code,
    ab.activity_name,
    ab.budget_year,
    ab.budget_month,
    ab.total_budget,
    ab.total_spent,
    (ab.total_budget - ab.total_spent) as remaining,
    CASE 
        WHEN ab.total_budget > 0 THEN ROUND((ab.total_spent / ab.total_budget * 100), 2)
        ELSE 0 
    END as utilization_percentage,
    ab.status
FROM activity_budgets ab
ORDER BY ab.budget_year DESC, ab.budget_month DESC;

-- =============================================
-- FUNCTIONS
-- =============================================

-- Function: Calculate Arrears
CREATE OR REPLACE FUNCTION calculate_member_arrears(p_member_id INTEGER)
RETURNS VOID AS $$
DECLARE
    v_total_arrears DECIMAL(12, 2);
    v_months_overdue INTEGER;
    v_last_payment_date DATE;
BEGIN
    -- Calculate total arrears
    SELECT 
        COALESCE(SUM(amount_due - amount_paid), 0),
        COUNT(*),
        MAX(paid_date)
    INTO v_total_arrears, v_months_overdue, v_last_payment_date
    FROM payment_schedule
    WHERE member_id = p_member_id 
    AND payment_status IN ('pending', 'partial', 'overdue');
    
    -- Update or insert arrears record
    INSERT INTO arrears (member_id, total_arrears, months_overdue, last_payment_date, last_calculated_at)
    VALUES (p_member_id, v_total_arrears, v_months_overdue, v_last_payment_date, CURRENT_TIMESTAMP)
    ON CONFLICT (member_id) 
    DO UPDATE SET 
        total_arrears = v_total_arrears,
        months_overdue = v_months_overdue,
        last_payment_date = v_last_payment_date,
        last_calculated_at = CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- Function: Generate Payment Schedule for All Members
CREATE OR REPLACE FUNCTION generate_payment_schedule(p_month INTEGER, p_year INTEGER)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER := 0;
    v_member RECORD;
    v_due_date DATE;
BEGIN
    v_due_date := make_date(p_year, p_month, 10); -- Due on 10th of each month
    
    FOR v_member IN SELECT id, monthly_dues FROM members WHERE status = 'active' LOOP
        INSERT INTO payment_schedule (member_id, period_month, period_year, amount_due, due_date)
        VALUES (v_member.id, p_month, p_year, v_member.monthly_dues, v_due_date)
        ON CONFLICT (member_id, period_month, period_year) DO NOTHING;
        
        v_count := v_count + 1;
    END LOOP;
    
    RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- SAMPLE DATA
-- =============================================

-- Sample Members
INSERT INTO members (member_code, name, block, unit_number, phone, monthly_dues) VALUES
    ('MBR001', 'Bapak Adi Wijaya', 'A', '01', '081234567890', 150000),
    ('MBR002', 'Ibu Siti Nurhaliza', 'A', '02', '081234567891', 150000),
    ('MBR003', 'Bapak Budi Santoso', 'B', '01', '081234567892', 150000),
    ('MBR004', 'Ibu Lia Amalia', 'B', '02', '081234567893', 150000),
    ('MBR005', 'Bapak Candra Kusuma', 'C', '01', '081234567894', 150000)
ON CONFLICT (member_code) DO NOTHING;

-- Sample Employees
INSERT INTO employees (employee_code, name, position, department, hire_date, salary) VALUES
    ('EMP001', 'Pak Joko', 'Security Guard', 'Security', '2024-01-01', 3500000),
    ('EMP002', 'Pak Andi', 'Security Guard', 'Security', '2024-01-01', 3500000),
    ('EMP003', 'Pak Budi', 'Gardener', 'Maintenance', '2024-02-01', 3000000),
    ('EMP004', 'Bu Sari', 'Cleaner', 'Maintenance', '2024-02-01', 2800000)
ON CONFLICT (employee_code) DO NOTHING;

COMMENT ON TABLE members IS 'Housing complex members/residents';
COMMENT ON TABLE income_transactions IS 'All income transactions including dues, donations, and grants';
COMMENT ON TABLE expense_transactions IS 'All expense transactions including salaries and maintenance';
COMMENT ON TABLE payment_schedule IS 'Monthly payment schedule for each member';
COMMENT ON TABLE arrears IS 'Tracking of member payment arrears';
COMMENT ON TABLE activity_budgets IS 'Activity budgets for events and projects';
COMMENT ON TABLE monthly_reports IS 'Monthly financial reports';
