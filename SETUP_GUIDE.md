# Environmental Management System - Quick Start Guide

## 🚀 Quick Setup

### 1. Database Setup

Make sure you have PostgreSQL installed and create a database:

```bash
createdb bayar_ipl
```

### 2. Configure Environment

Update your `.env.local` file with your database connection:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/bayar_ipl
```

### 3. Initialize the System

Run the setup script to initialize the database and create sample data:

```bash
node scripts/setup.js init
```

This will:
- Run all database migrations
- Create tables and sample data
- Generate payment schedules for the current month
- Calculate arrears for all members

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Access the System

- **Dashboard**: http://localhost:3000/dashboard
- **Management**: http://localhost:3000/management
- **Categories**: http://localhost:3000/categories

---

## 📋 Available Commands

### Setup Commands

```bash
# Initialize system (first time setup)
node scripts/setup.js init

# Run migrations only
node scripts/setup.js migrate

# Generate payment schedules for current month
node scripts/setup.js schedule

# Calculate arrears for all members
node scripts/setup.js arrears

# Check system status
node scripts/setup.js status

# Show help
node scripts/setup.js help
```

---

## 🔌 API Endpoints

### Members
- `GET /api/members` - Fetch members
- `POST /api/members` - Create member
- `PUT /api/members` - Update member
- `DELETE /api/members?id=X` - Deactivate member

### Income
- `GET /api/income` - Fetch income transactions
- `POST /api/income` - Create income transaction

### Expenses
- `GET /api/expenses` - Fetch expense transactions
- `POST /api/expenses` - Create expense transaction

### Reports
- `GET /api/reports/monthly?month=X&year=Y` - Generate monthly report
- `POST /api/reports/monthly` - Get detailed report

### Arrears
- `GET /api/arrears` - Fetch arrears
- `POST /api/arrears` - Calculate arrears

### Budgets
- `GET /api/budgets` - Fetch budgets
- `POST /api/budgets` - Create budget
- `PUT /api/budgets` - Update budget status

---

## 📊 System Features

### Income Management
- ✅ Membership Dues (Iuran Warga)
- ✅ Donations (Donasi)
- ✅ Grants (Hibah)
- ✅ Late Fees (Denda Keterlambatan)

### Expense Management
- ✅ Employee Salaries (Gaji Karyawan)
- ✅ Routine Maintenance (Pemeliharaan Rutin)
- ✅ Security Post Support:
  - Pantry (Dukungan Pos Keamanan - Pantry)
  - Equipment (Dukungan Pos Keamanan - Peralatan)
  - Security Tools (Dukungan Pos Keamanan - Alat Keamanan)
- ✅ Utilities (Listrik, Air)

### Reporting
- ✅ Monthly Financial Reports
- ✅ Member Payment Details
- ✅ IPL Arrears Information
- ✅ Budget vs Actual Tracking

---

## 🎯 Monthly Tasks

### Beginning of Month
```bash
# Generate payment schedules
node scripts/setup.js schedule
```

### Weekly
```bash
# Calculate arrears
node scripts/setup.js arrears
```

### End of Month
```bash
# Generate monthly report
curl "http://localhost:3000/api/reports/monthly?month=2&year=2026"
```

---

## 📝 Sample API Calls

### Create a Member
```bash
curl -X POST http://localhost:3000/api/members \
  -H "Content-Type: application/json" \
  -d '{
    "member_code": "MBR006",
    "name": "Bapak Eko Prasetyo",
    "block": "E",
    "unit_number": "01",
    "phone": "081234567896",
    "monthly_dues": 150000
  }'
```

### Record Income (Membership Dues)
```bash
curl -X POST http://localhost:3000/api/income \
  -H "Content-Type: application/json" \
  -d '{
    "member_id": 1,
    "category_id": 1,
    "amount": 150000,
    "payment_method": "transfer",
    "reference_number": "TRF20260208001"
  }'
```

### Record Expense (Security Pantry)
```bash
curl -X POST http://localhost:3000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{
    "category_id": 3,
    "amount": 500000,
    "payee": "Toko Sumber Rezeki",
    "payment_method": "cash",
    "notes": "Belanja bulanan pantry pos keamanan"
  }'
```

### Create Activity Budget
```bash
curl -X POST http://localhost:3000/api/budgets \
  -H "Content-Type: application/json" \
  -d '{
    "activity_name": "Perayaan 17 Agustus 2026",
    "budget_year": 2026,
    "budget_month": 8,
    "total_budget": 5000000,
    "items": [
      {
        "item_name": "Dekorasi",
        "estimated_amount": 1000000
      },
      {
        "item_name": "Konsumsi",
        "estimated_amount": 2000000,
        "quantity": 100,
        "unit_price": 20000
      }
    ]
  }'
```

---

## 🗂️ File Structure

```
bayar-ipl/
├── database/
│   ├── migrations/
│   │   ├── 001_create_categories.sql
│   │   └── 002_environmental_management.sql
│   └── README.md
├── scripts/
│   └── setup.js
├── src/
│   └── app/
│       ├── api/
│       │   ├── members/route.ts
│       │   ├── income/route.ts
│       │   ├── expenses/route.ts
│       │   ├── arrears/route.ts
│       │   ├── budgets/route.ts
│       │   └── reports/
│       │       └── monthly/route.ts
│       ├── dashboard/
│       ├── management/
│       └── categories/
├── ENVIRONMENTAL_MANAGEMENT_SYSTEM.md
└── SETUP_GUIDE.md (this file)
```

---

## 🔍 Troubleshooting

### Database Connection Error
```bash
# Check if PostgreSQL is running
pg_isready

# Test connection
psql -U your_username -d bayar_ipl
```

### Migration Errors
```bash
# Drop and recreate database (WARNING: This deletes all data!)
dropdb bayar_ipl
createdb bayar_ipl
node scripts/setup.js init
```

### Check System Status
```bash
node scripts/setup.js status
```

---

## 📚 Documentation

For detailed documentation, see:
- **Full System Documentation**: `ENVIRONMENTAL_MANAGEMENT_SYSTEM.md`
- **Database Schema**: `database/migrations/002_environmental_management.sql`
- **API Documentation**: See individual route files in `src/app/api/`

---

## 🎉 You're Ready!

The Environmental Management System is now set up and ready to use. Visit:
- http://localhost:3000/management - Management interface
- http://localhost:3000/dashboard - Financial dashboard

For support, refer to the comprehensive documentation in `ENVIRONMENTAL_MANAGEMENT_SYSTEM.md`.
