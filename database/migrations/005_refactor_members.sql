-- Refactor Members Table and Reset IDs

-- 1. Drop view that depends on columns to be removed
DROP VIEW IF EXISTS v_member_payment_summary;

-- 2. Remove columns
ALTER TABLE members 
DROP COLUMN IF EXISTS member_code,
DROP COLUMN IF EXISTS block,
DROP COLUMN IF EXISTS phone;

-- 3. Reset IDs and Reseed Data
-- We truncate with CASCADE to clear dependent tables (arrears, payment_schedule, income_transactions)
-- This effectively "resets" the system data-wise, which matches the "clean slate" Id requirement.
TRUNCATE TABLE members RESTART IDENTITY CASCADE;

-- 4. Re-insert Data with sequential IDs
INSERT INTO members (name, unit_number, monthly_dues, join_date) VALUES
    ('DEVELOPER 1', '1', 150000, '2026-01-01'),
    ('BPK. ZUL', '2', 150000, '2026-01-01'),
    ('BPK. DIDIN', '3', 150000, '2026-01-01'),
    ('KAVLING 4', '4', 150000, '2026-01-01'),
    ('BPK. SUYAT', '5', 150000, '2026-01-01'),
    ('BPK. TEMI', '6', 150000, '2026-01-01'),
    ('BPK. YUDI', '7', 150000, '2026-01-01'),
    ('BPK. ANSHORI', '8', 150000, '2026-01-01'),
    ('BPK. ARSY', '9', 150000, '2026-01-01'),
    ('BPK. RUSTAM', '10', 150000, '2026-01-01'),
    ('BPK. SARMAN', '11', 150000, '2026-01-01'),
    ('IBU SUM', '12', 150000, '2026-01-01'),
    ('BPK. FUAD', '14', 150000, '2026-01-01'),
    ('BPK. ANDRY', '15', 150000, '2026-01-01'),
    ('BPK. FITRAH', '16', 150000, '2026-01-01'),
    ('BPK. ROHMAT', '17', 150000, '2026-01-01'),
    ('BPK. HERMAN', '18', 150000, '2026-01-01'),
    ('BPK. ALI', '19', 150000, '2026-01-01'),
    ('BPK. IMAM', '20', 150000, '2026-01-01'),
    ('BPK. NOVAN', '21', 150000, '2026-01-01'),
    ('BPK. WAWAN', '22', 150000, '2026-01-01'),
    ('BPK. TRI', '23', 150000, '2026-01-01');

-- 5. Recreate View without dropped columns
CREATE OR REPLACE VIEW v_member_payment_summary AS
SELECT 
    m.id,
    m.name,
    m.unit_number,
    m.monthly_dues,
    COALESCE(a.total_arrears, 0) as total_arrears,
    COALESCE(a.months_overdue, 0) as months_overdue,
    a.last_payment_date,
    m.status
FROM members m
LEFT JOIN arrears a ON m.id = a.member_id
WHERE m.status = 'active'
ORDER BY NULLIF(regexp_replace(m.unit_number, '\D', '', 'g'), '')::int;
