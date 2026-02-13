#!/usr/bin/env node

/**
 * Environmental Management System - Setup Script
 * This script helps initialize the database and create sample data
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function runMigration(filePath) {
    console.log(`\n📄 Running migration: ${path.basename(filePath)}`);
    try {
        const sql = fs.readFileSync(filePath, 'utf8');
        await pool.query(sql);
        console.log(`✅ Migration completed successfully`);
        return true;
    } catch (error) {
        console.error(`❌ Migration failed:`, error.message);
        return false;
    }
}

async function generatePaymentSchedules() {
    console.log(`\n📅 Generating payment schedules for current month...`);
    try {
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();

        const result = await pool.query(
            'SELECT generate_payment_schedule($1, $2)',
            [month, year]
        );

        const count = result.rows[0].generate_payment_schedule;
        console.log(`✅ Generated payment schedules for ${count} members`);
        return true;
    } catch (error) {
        console.error(`❌ Failed to generate payment schedules:`, error.message);
        return false;
    }
}

async function calculateAllArrears() {
    console.log(`\n💰 Calculating arrears for all members...`);
    try {
        const members = await pool.query(
            'SELECT id FROM members WHERE status = $1',
            ['active']
        );

        for (const member of members.rows) {
            await pool.query('SELECT calculate_member_arrears($1)', [member.id]);
        }

        console.log(`✅ Calculated arrears for ${members.rows.length} members`);
        return true;
    } catch (error) {
        console.error(`❌ Failed to calculate arrears:`, error.message);
        return false;
    }
}

async function showSystemStatus() {
    console.log(`\n📊 System Status:`);
    console.log(`${'='.repeat(50)}`);

    try {
        // Count members
        const membersResult = await pool.query(
            'SELECT COUNT(*) as count FROM members WHERE status = $1',
            ['active']
        );
        console.log(`👥 Active Members: ${membersResult.rows[0].count}`);

        // Count employees
        const employeesResult = await pool.query(
            'SELECT COUNT(*) as count FROM employees WHERE status = $1',
            ['active']
        );
        console.log(`👷 Active Employees: ${employeesResult.rows[0].count}`);

        // Total arrears
        const arrearsResult = await pool.query(
            'SELECT COALESCE(SUM(total_arrears), 0) as total FROM arrears'
        );
        console.log(`💸 Total Arrears: Rp ${parseFloat(arrearsResult.rows[0].total).toLocaleString('id-ID')}`);

        // This month's income
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const incomeResult = await pool.query(
            'SELECT COALESCE(SUM(amount), 0) as total FROM income_transactions WHERE transaction_date >= $1',
            [startOfMonth]
        );
        console.log(`📈 This Month's Income: Rp ${parseFloat(incomeResult.rows[0].total).toLocaleString('id-ID')}`);

        // This month's expenses
        const expenseResult = await pool.query(
            'SELECT COALESCE(SUM(amount), 0) as total FROM expense_transactions WHERE transaction_date >= $1',
            [startOfMonth]
        );
        console.log(`📉 This Month's Expenses: Rp ${parseFloat(expenseResult.rows[0].total).toLocaleString('id-ID')}`);

        console.log(`${'='.repeat(50)}`);
    } catch (error) {
        console.error(`❌ Failed to fetch system status:`, error.message);
    }
}

async function main() {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║   Environmental Management System - Setup Script     ║
║   Housing Complex Financial Management               ║
╚═══════════════════════════════════════════════════════╝
    `);

    const args = process.argv.slice(2);
    const command = args[0] || 'help';

    try {
        // Test database connection
        console.log(`🔌 Testing database connection...`);
        await pool.query('SELECT NOW()');
        console.log(`✅ Database connection successful`);

        switch (command) {
            case 'migrate':
                console.log(`\n🚀 Running database migrations...`);
                const migrationsDir = path.join(__dirname, '..', 'database', 'migrations');
                const files = fs.readdirSync(migrationsDir).sort();

                for (const file of files) {
                    if (file.endsWith('.sql')) {
                        const success = await runMigration(path.join(migrationsDir, file));
                        if (!success) {
                            console.log(`\n⚠️  Migration stopped due to error`);
                            break;
                        }
                    }
                }
                console.log(`\n✨ All migrations completed`);
                break;

            case 'schedule':
                await generatePaymentSchedules();
                break;

            case 'arrears':
                await calculateAllArrears();
                break;

            case 'status':
                await showSystemStatus();
                break;

            case 'init':
                console.log(`\n🎬 Initializing system...`);

                // Run migrations
                const migrationsDir2 = path.join(__dirname, '..', 'database', 'migrations');
                const files2 = fs.readdirSync(migrationsDir2).sort();

                for (const file of files2) {
                    if (file.endsWith('.sql')) {
                        await runMigration(path.join(migrationsDir2, file));
                    }
                }

                // Generate schedules
                await generatePaymentSchedules();

                // Calculate arrears
                await calculateAllArrears();

                // Show status
                await showSystemStatus();

                console.log(`\n✨ System initialization completed!`);
                break;

            case 'help':
            default:
                console.log(`
Available commands:

  node scripts/setup.js migrate   - Run all database migrations
  node scripts/setup.js schedule  - Generate payment schedules for current month
  node scripts/setup.js arrears   - Calculate arrears for all members
  node scripts/setup.js status    - Show system status
  node scripts/setup.js init      - Initialize system (migrate + schedule + arrears)
  node scripts/setup.js help      - Show this help message

Examples:

  # Initialize the system for the first time
  node scripts/setup.js init

  # Generate payment schedules at the start of each month
  node scripts/setup.js schedule

  # Check system status
  node scripts/setup.js status
                `);
                break;
        }

    } catch (error) {
        console.error(`\n❌ Error:`, error.message);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

main();
