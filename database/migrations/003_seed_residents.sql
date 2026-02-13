-- Seed Initial Residents Data
-- Format: House Number | Resident Name

INSERT INTO members (member_code, name, block, unit_number, monthly_dues, join_date) VALUES
    ('KAV-001', 'DEVELOPER 1', 'KAV', '1', 150000, '2026-01-01'),
    ('KAV-002', 'BPK. ZUL', 'KAV', '2', 150000, '2026-01-01'),
    ('KAV-003', 'BPK. DIDIN', 'KAV', '3', 150000, '2026-01-01'),
    ('KAV-004', 'KAVLING 4', 'KAV', '4', 150000, '2026-01-01'),
    ('KAV-005', 'BPK. SUYAT', 'KAV', '5', 150000, '2026-01-01'),
    ('KAV-006', 'BPK. TEMI', 'KAV', '6', 150000, '2026-01-01'),
    ('KAV-007', 'BPK. YUDI', 'KAV', '7', 150000, '2026-01-01'),
    ('KAV-008', 'BPK. ANSHORI', 'KAV', '8', 150000, '2026-01-01'),
    ('KAV-009', 'BPK. ARSY', 'KAV', '9', 150000, '2026-01-01'),
    ('KAV-010', 'BPK. RUSTAM', 'KAV', '10', 150000, '2026-01-01'),
    ('KAV-011', 'BPK. SARMAN', 'KAV', '11', 150000, '2026-01-01'),
    ('KAV-012', 'IBU SUM', 'KAV', '12', 150000, '2026-01-01'),
    ('KAV-014', 'BPK. FUAD', 'KAV', '14', 150000, '2026-01-01'),
    ('KAV-015', 'BPK. ANDRY', 'KAV', '15', 150000, '2026-01-01'),
    ('KAV-016', 'BPK. FITRAH', 'KAV', '16', 150000, '2026-01-01'),
    ('KAV-017', 'BPK. ROHMAT', 'KAV', '17', 150000, '2026-01-01'),
    ('KAV-018', 'BPK. HERMAN', 'KAV', '18', 150000, '2026-01-01'),
    ('KAV-019', 'BPK. ALI', 'KAV', '19', 150000, '2026-01-01'),
    ('KAV-020', 'BPK. IMAM', 'KAV', '20', 150000, '2026-01-01'),
    ('KAV-021', 'BPK. NOVAN', 'KAV', '21', 150000, '2026-01-01'),
    ('KAV-022', 'BPK. WAWAN', 'KAV', '22', 150000, '2026-01-01'),
    ('KAV-023', 'BPK. TRI', 'KAV', '23', 150000, '2026-01-01')
ON CONFLICT (member_code) DO UPDATE SET
    name = EXCLUDED.name,
    block = EXCLUDED.block,
    unit_number = EXCLUDED.unit_number;
