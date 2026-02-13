-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    cat_name VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expenditure')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_categories_type ON categories(type);
CREATE INDEX IF NOT EXISTS idx_categories_created_at ON categories(created_at DESC);

-- Clear existing categories and insert matching the application form
TRUNCATE TABLE categories RESTART IDENTITY;
INSERT INTO categories (cat_name, type) VALUES
    ('Regular Income (IPL)', 'income'),
    ('Donations', 'income'),
    ('Activity Fees', 'income'),
    ('Neighborhood Association Fees', 'income'),
    ('Debt Settlement', 'income'),
    ('Payment of Arrears', 'income'),
    ('Salary', 'expenditure'),
    ('Electricity', 'expenditure'),
    ('Pantry', 'expenditure'),
    ('Routine Operations', 'expenditure'),
    ('Facility Repairs', 'expenditure'),
    ('Community Activities', 'expenditure'),
    ('Social Assistance', 'expenditure');
