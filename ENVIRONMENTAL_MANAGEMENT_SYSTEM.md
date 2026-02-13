# Environmental Management System
## Housing Complex Financial Management System

### Overview
This is a comprehensive financial management system designed specifically for housing complex environmental management. The system handles income tracking (membership dues, donations, grants), expense management (salaries, maintenance, security support), monthly reporting, member payment tracking, arrears monitoring, and activity budgeting.

---

## Features

### 1. **Income Management**
- **Membership Dues (Iuran Warga)**: Track monthly dues from residents
- **Donations (Donasi)**: Record donations from members or external parties
- **Grants (Hibah)**: Manage grants from government or organizations
- **Late Fees**: Automatic calculation of late payment penalties
- **Payment Methods**: Support for cash, transfer, check, and other methods
- **Receipt Management**: Track receipt numbers and reference numbers

### 2. **Expense Management**
- **Employee Salaries (Gaji Karyawan)**: Manage salary payments for all staff
- **Routine Maintenance (Pemeliharaan Rutin)**: Track facility maintenance costs
- **Security Post Support**:
  - Pantry supplies
  - Equipment
  - Security tools
- **Utilities**: Electricity and water bills
- **Other Expenses**: Cleaning, landscaping, and miscellaneous costs

### 3. **Member Management**
- Member registration with unique codes
- Block and unit number tracking
- Contact information (phone, email)
- Monthly dues configuration
- Status tracking (active/inactive/suspended)
- Payment history

### 4. **Payment Tracking**
- Automated payment schedule generation
- Payment status monitoring (pending/partial/paid/overdue)
- Late fee calculation
- Payment method tracking
- Receipt and reference number management

### 5. **Arrears Monitoring**
- Real-time arrears calculation
- Months overdue tracking
- Last payment date tracking
- Arrears summary by member
- Automated arrears calculation function

### 6. **Activity Budgets**
- Budget creation with detailed items
- Budget approval workflow
- Budget vs actual tracking
- Utilization percentage monitoring
- Multi-item budget support
- Category-based expense allocation

### 7. **Monthly Reports**
- Automated report generation
- Income vs expense analysis
- Opening and closing balance tracking
- Member payment statistics
- Payment rate calculation
- Detailed breakdowns by category
- Top expenses tracking

---

## Database Schema

### Core Tables

#### **members**
Stores resident/member information
- `id`: Primary key
- `member_code`: Unique member identifier (e.g., MBR001)
- `name`: Member name
- `block`: Block designation (e.g., A, B, C)
- `unit_number`: Unit number within block
- `phone`, `email`: Contact information
- `monthly_dues`: Monthly payment amount
- `status`: active/inactive/suspended

#### **income_categories**
Predefined income categories
- Iuran Warga (Membership Dues)
- Donasi (Donations)
- Hibah (Grants)
- Denda Keterlambatan (Late Fees)
- Lain-lain (Others)

#### **expense_categories**
Predefined expense categories
- Gaji Karyawan (Employee Salaries)
- Pemeliharaan Rutin (Routine Maintenance)
- Dukungan Pos Keamanan - Pantry
- Dukungan Pos Keamanan - Peralatan
- Dukungan Pos Keamanan - Alat Keamanan
- Utilities (Electricity, Water)
- Others

#### **income_transactions**
All income transactions with auto-generated codes (INC-XXXXXX)

#### **expense_transactions**
All expense transactions with auto-generated codes (EXP-XXXXXX)

#### **payment_schedule**
Monthly payment schedule for each member

#### **arrears**
Tracks outstanding payments per member

#### **activity_budgets**
Activity budgets with auto-generated codes (BDG-XXXXXX)

#### **budget_items**
Detailed items within each budget

#### **monthly_reports**
Generated monthly financial reports (RPT-YYYYMM)

#### **employees**
Employee information for salary management

#### **salary_payments**
Salary payment tracking linked to expense transactions

---

## API Endpoints

### Members API (`/api/members`)
- **GET**: Fetch members with filters (block, status, search)
- **POST**: Create new member
- **PUT**: Update member information
- **DELETE**: Deactivate member (soft delete)

### Income API (`/api/income`)
- **GET**: Fetch income transactions with filters (date range, category, member)
- **POST**: Create income transaction

### Expenses API (`/api/expenses`)
- **GET**: Fetch expense transactions with filters (date range, category)
- **POST**: Create expense transaction

### Monthly Reports API (`/api/reports/monthly`)
- **GET**: Generate or fetch monthly report (month, year required)
- **POST**: Get detailed monthly report with breakdowns

### Arrears API (`/api/arrears`)
- **GET**: Fetch arrears information with filters
- **POST**: Calculate arrears for member(s)

### Budgets API (`/api/budgets`)
- **GET**: Fetch activity budgets with filters (year, status)
- **POST**: Create activity budget with items
- **PUT**: Update budget status (approve/activate/complete)

---

## Setup Instructions

### 1. Database Setup

```bash
# Connect to your PostgreSQL database
psql -U your_username -d your_database

# Run migrations in order
\i database/migrations/001_create_categories.sql
\i database/migrations/002_environmental_management.sql
```

### 2. Environment Variables

Create or update `.env.local`:

```env
DATABASE_URL=postgresql://username:password@host:port/database
```

### 3. Install Dependencies

```bash
npm install pg
```

### 4. Run the Application

```bash
npm run dev
```

---

## Usage Examples

### 1. Create a New Member

```typescript
POST /api/members
{
  "member_code": "MBR006",
  "name": "Bapak Dedi Kurniawan",
  "block": "D",
  "unit_number": "01",
  "phone": "081234567895",
  "email": "dedi@example.com",
  "monthly_dues": 150000
}
```

### 2. Record Income (Membership Dues)

```typescript
POST /api/income
{
  "member_id": 1,
  "category_id": 1, // Iuran Warga
  "amount": 150000,
  "transaction_date": "2026-02-08",
  "payment_method": "transfer",
  "reference_number": "TRF20260208001",
  "created_by": "admin"
}
```

### 3. Record Expense (Security Pantry)

```typescript
POST /api/expenses
{
  "category_id": 3, // Dukungan Pos Keamanan - Pantry
  "amount": 500000,
  "transaction_date": "2026-02-08",
  "payee": "Toko Sumber Rezeki",
  "payment_method": "cash",
  "notes": "Belanja bulanan pantry pos keamanan",
  "created_by": "admin"
}
```

### 4. Create Activity Budget

```typescript
POST /api/budgets
{
  "activity_name": "Perayaan 17 Agustus 2026",
  "description": "Budget untuk perayaan kemerdekaan",
  "budget_year": 2026,
  "budget_month": 8,
  "total_budget": 5000000,
  "items": [
    {
      "item_name": "Dekorasi",
      "estimated_amount": 1000000,
      "quantity": 1
    },
    {
      "item_name": "Konsumsi",
      "estimated_amount": 2000000,
      "quantity": 100,
      "unit_price": 20000
    },
    {
      "item_name": "Hadiah Lomba",
      "estimated_amount": 1500000,
      "quantity": 1
    }
  ],
  "created_by": "admin"
}
```

### 5. Generate Monthly Report

```typescript
GET /api/reports/monthly?month=2&year=2026
```

### 6. Check Member Arrears

```typescript
GET /api/arrears?minAmount=100000
```

### 7. Calculate Arrears for All Members

```typescript
POST /api/arrears
{
  // Leave empty to calculate for all members
}
```

---

## Database Functions

### `calculate_member_arrears(member_id)`
Calculates and updates arrears for a specific member based on unpaid payment schedules.

```sql
SELECT calculate_member_arrears(1);
```

### `generate_payment_schedule(month, year)`
Generates payment schedule for all active members for a specific month/year.

```sql
SELECT generate_payment_schedule(2, 2026);
```

---

## Views

### `v_member_payment_summary`
Complete member information with arrears summary

### `v_income_summary`
Income summary grouped by category and period

### `v_expense_summary`
Expense summary grouped by category and period

### `v_budget_vs_actual`
Budget utilization tracking

---

## Report Types

### 1. Monthly Financial Report
- Total Income
- Total Expense
- Net Balance
- Opening/Closing Balance
- Member Payment Statistics
- Payment Rate Percentage

### 2. Detailed Monthly Report
- Income breakdown by category
- Expense breakdown by category
- Member payment details
- Top 10 expenses

### 3. Arrears Report
- Members with outstanding payments
- Total arrears amount
- Months overdue
- Last payment date

### 4. Budget Report
- Budget vs Actual comparison
- Utilization percentage
- Remaining budget
- Budget status

---

## Security Considerations

1. **Input Validation**: All API endpoints validate required fields
2. **SQL Injection Protection**: Using parameterized queries
3. **Transaction Safety**: Budget creation uses database transactions
4. **Soft Deletes**: Members are deactivated, not deleted
5. **Audit Trail**: All tables include created_at and updated_at timestamps

---

## Best Practices

1. **Generate Payment Schedules**: Run at the beginning of each month
   ```sql
   SELECT generate_payment_schedule(EXTRACT(MONTH FROM CURRENT_DATE), EXTRACT(YEAR FROM CURRENT_DATE));
   ```

2. **Calculate Arrears**: Run weekly or after payment updates
   ```typescript
   POST /api/arrears
   ```

3. **Generate Monthly Reports**: Run at month-end
   ```typescript
   GET /api/reports/monthly?month=X&year=Y
   ```

4. **Budget Approval**: Use status workflow
   - draft → approved → active → completed

5. **Backup Database**: Regular backups recommended

---

## Future Enhancements

- [ ] Email notifications for overdue payments
- [ ] SMS reminders for payment due dates
- [ ] PDF export for monthly reports
- [ ] Excel export for member lists and transactions
- [ ] Dashboard analytics and charts
- [ ] Mobile app for member self-service
- [ ] Online payment integration
- [ ] Document attachment support
- [ ] Multi-year budget planning
- [ ] Forecasting and trend analysis

---

## Support

For issues or questions, please refer to the database schema comments and API endpoint documentation above.

---

## License

This system is proprietary software for housing complex management.

---

## Version History

- **v1.0.0** (2026-02-08): Initial release
  - Complete database schema
  - Core API endpoints
  - Member, income, expense management
  - Monthly reporting
  - Arrears tracking
  - Activity budgeting
