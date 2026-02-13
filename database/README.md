# Database Setup Guide

## Neon PostgreSQL Connection

This project uses Neon PostgreSQL as the database. The connection string is stored in `.env.local`.

### Connection String
```
postgresql://neondb_owner:npg_aKwl8qoY9Bir@ep-green-field-ady3e6ik-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

## Setup Instructions

### 1. Connect to Neon DB via psql

You can connect directly using psql:

```bash
psql 'postgresql://neondb_owner:npg_aKwl8qoY9Bir@ep-green-field-ady3e6ik-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require'
```

### 2. Run Database Migrations

Execute the migration file to create the categories table:

```bash
psql 'postgresql://neondb_owner:npg_aKwl8qoY9Bir@ep-green-field-ady3e6ik-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require' -f database/migrations/001_create_categories.sql
```

Or manually copy and paste the SQL from `database/migrations/001_create_categories.sql` into the psql console.

### 3. Verify Table Creation

After running the migration, verify the table was created:

```sql
-- List all tables
\dt

-- View categories table structure
\d categories

-- View sample data
SELECT * FROM categories;
```

## Categories Table Schema

```sql
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    cat_name VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expenditure')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Columns:
- `id`: Auto-incrementing primary key
- `cat_name`: Category name (e.g., "Iuran IPL", "Gaji Satpam")
- `type`: Either 'income' or 'expenditure'
- `created_at`: Timestamp when category was created
- `updated_at`: Timestamp when category was last updated

## Using the Categories Feature

### Access the Categories Page

Navigate to: `http://localhost:3000/categories`

### Features:
1. **Add New Category**: Fill in the form with category name and select type (Income/Expenditure)
2. **View All Categories**: See all categories in a beautiful list with type indicators
3. **Real-time Updates**: Categories list updates automatically after adding new ones

### API Endpoints

#### GET /api/categories
Fetch all categories
```javascript
const response = await fetch('/api/categories');
const data = await response.json();
// Returns: { categories: [...] }
```

#### POST /api/categories
Create a new category
```javascript
const response = await fetch('/api/categories', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    catName: 'New Category',
    type: 'income' // or 'expenditure'
  })
});
```

## Environment Variables

The `.env.local` file contains:
```
DATABASE_URL="postgresql://neondb_owner:npg_aKwl8qoY9Bir@ep-green-field-ady3e6ik-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
```

**Note**: This file is gitignored for security. Never commit database credentials to version control.

## Troubleshooting

### Connection Issues
If you can't connect to the database:
1. Verify your internet connection
2. Check if the Neon database is active
3. Ensure the connection string in `.env.local` is correct

### Table Not Found
If you get "relation 'categories' does not exist":
1. Run the migration script
2. Verify you're connected to the correct database
3. Check table creation with `\dt` in psql

### SSL/TLS Errors
The connection requires SSL. Make sure:
- `sslmode=require` is in the connection string
- Your PostgreSQL client supports SSL connections
