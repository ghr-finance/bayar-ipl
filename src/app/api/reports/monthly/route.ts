import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// GET: Generate or fetch monthly report
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const month = parseInt(searchParams.get('month') || '0');
        const year = parseInt(searchParams.get('year') || '0');

        if (!month || !year) {
            return NextResponse.json(
                { success: false, error: 'Month and year are required' },
                { status: 400 }
            );
        }

        // Check if report already exists
        const existingReport = await pool.query(
            'SELECT * FROM monthly_reports WHERE report_month = $1 AND report_year = $2',
            [month, year]
        );

        if (existingReport.rows.length > 0) {
            return NextResponse.json({
                success: true,
                data: existingReport.rows[0]
            });
        }

        // Generate new report
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);

        // Get total income
        const incomeResult = await pool.query(
            `SELECT COALESCE(SUM(amount), 0) as total
             FROM income_transactions
             WHERE transaction_date >= $1 AND transaction_date <= $2`,
            [startDate, endDate]
        );

        // Get total expense
        const expenseResult = await pool.query(
            `SELECT COALESCE(SUM(amount), 0) as total
             FROM expense_transactions
             WHERE transaction_date >= $1 AND transaction_date <= $2`,
            [startDate, endDate]
        );

        // Get member payment statistics
        const memberStats = await pool.query(
            `SELECT 
                COUNT(DISTINCT m.id) as total_members,
                COUNT(DISTINCT CASE WHEN ps.payment_status = 'paid' THEN ps.member_id END) as members_paid,
                COUNT(DISTINCT CASE WHEN ps.payment_status IN ('pending', 'overdue') THEN ps.member_id END) as members_overdue
             FROM members m
             LEFT JOIN payment_schedule ps ON m.id = ps.member_id 
                AND ps.period_month = $1 AND ps.period_year = $2
             WHERE m.status = 'active'`,
            [month, year]
        );

        const totalIncome = parseFloat(incomeResult.rows[0].total);
        const totalExpense = parseFloat(expenseResult.rows[0].total);
        const netBalance = totalIncome - totalExpense;
        const totalMembers = parseInt(memberStats.rows[0].total_members);
        const membersPaid = parseInt(memberStats.rows[0].members_paid);
        const membersOverdue = parseInt(memberStats.rows[0].members_overdue);
        const paymentRate = totalMembers > 0 ? (membersPaid / totalMembers * 100).toFixed(2) : 0;

        // Get previous month's closing balance as opening balance
        const prevMonth = month === 1 ? 12 : month - 1;
        const prevYear = month === 1 ? year - 1 : year;
        const prevReport = await pool.query(
            'SELECT closing_balance FROM monthly_reports WHERE report_month = $1 AND report_year = $2',
            [prevMonth, prevYear]
        );
        const openingBalance = prevReport.rows.length > 0 ? parseFloat(prevReport.rows[0].closing_balance) : 0;
        const closingBalance = openingBalance + netBalance;

        // Generate report code
        const reportCode = `RPT-${year}${String(month).padStart(2, '0')}`;

        // Insert report
        const insertQuery = `
            INSERT INTO monthly_reports (
                report_code, report_month, report_year, total_income, total_expense,
                net_balance, opening_balance, closing_balance, total_members,
                members_paid, members_overdue, payment_rate, generated_by, generated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            RETURNING *
        `;

        const result = await pool.query(insertQuery, [
            reportCode,
            month,
            year,
            totalIncome,
            totalExpense,
            netBalance,
            openingBalance,
            closingBalance,
            totalMembers,
            membersPaid,
            membersOverdue,
            paymentRate,
            'system',
            new Date()
        ]);

        return NextResponse.json({
            success: true,
            data: result.rows[0],
            message: 'Monthly report generated successfully'
        });
    } catch (error: any) {
        console.error('Error generating monthly report:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

// POST: Get detailed monthly report with breakdowns
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { month, year } = body;

        if (!month || !year) {
            return NextResponse.json(
                { success: false, error: 'Month and year are required' },
                { status: 400 }
            );
        }

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);

        // Get income breakdown by category
        const incomeBreakdown = await pool.query(
            `SELECT 
                ic.category_name,
                COUNT(it.id) as transaction_count,
                COALESCE(SUM(it.amount), 0) as total_amount
             FROM income_categories ic
             LEFT JOIN income_transactions it ON ic.id = it.category_id
                AND it.transaction_date >= $1 AND it.transaction_date <= $2
             GROUP BY ic.id, ic.category_name
             ORDER BY total_amount DESC`,
            [startDate, endDate]
        );

        // Get expense breakdown by category
        const expenseBreakdown = await pool.query(
            `SELECT 
                ec.category_name,
                COUNT(et.id) as transaction_count,
                COALESCE(SUM(et.amount), 0) as total_amount
             FROM expense_categories ec
             LEFT JOIN expense_transactions et ON ec.id = et.category_id
                AND et.transaction_date >= $1 AND et.transaction_date <= $2
             GROUP BY ec.id, ec.category_name
             ORDER BY total_amount DESC`,
            [startDate, endDate]
        );

        // Get payment details by member
        const memberPayments = await pool.query(
            `SELECT 
                m.id as member_id,
                m.name,
                m.unit_number,
                ps.amount_due,
                ps.amount_paid,
                ps.payment_status,
                ps.paid_date
             FROM members m
             LEFT JOIN payment_schedule ps ON m.id = ps.member_id
                AND ps.period_month = $1 AND ps.period_year = $2
             WHERE m.status = 'active'
             ORDER BY NULLIF(regexp_replace(m.unit_number, '\\D', '', 'g'), '')::int`,
            [month, year]
        );

        // Get top expenses
        const topExpenses = await pool.query(
            `SELECT 
                et.transaction_code,
                et.transaction_date,
                ec.category_name,
                et.payee,
                et.amount,
                et.notes
             FROM expense_transactions et
             JOIN expense_categories ec ON et.category_id = ec.id
             WHERE et.transaction_date >= $1 AND et.transaction_date <= $2
             ORDER BY et.amount DESC
             LIMIT 10`,
            [startDate, endDate]
        );

        return NextResponse.json({
            success: true,
            data: {
                income_breakdown: incomeBreakdown.rows,
                expense_breakdown: expenseBreakdown.rows,
                member_payments: memberPayments.rows,
                top_expenses: topExpenses.rows
            }
        });
    } catch (error: any) {
        console.error('Error fetching detailed report:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
