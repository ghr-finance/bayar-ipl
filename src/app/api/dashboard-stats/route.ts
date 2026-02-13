import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const year = parseInt(searchParams.get('year') || '2026');
        const month = parseInt(searchParams.get('month') || '2'); // current month

        // 1. Overall Metrics (All Time)
        const overallMetrics = await query(`
            SELECT 
                (SELECT COALESCE(SUM(amount), 0) FROM income_transactions) as total_income,
                (SELECT COALESCE(SUM(amount), 0) FROM expense_transactions) as total_expense
        `);

        // 2. This Month Metrics
        const monthlyMetrics = await query(`
            SELECT 
                (SELECT COALESCE(SUM(amount), 0) FROM income_transactions 
                 WHERE EXTRACT(MONTH FROM transaction_date) = $1 AND EXTRACT(YEAR FROM transaction_date) = $2) as month_income,
                (SELECT COALESCE(SUM(amount), 0) FROM expense_transactions 
                 WHERE EXTRACT(MONTH FROM transaction_date) = $1 AND EXTRACT(YEAR FROM transaction_date) = $2) as month_expense,
                (SELECT MAX(amount) FROM expense_transactions 
                 WHERE EXTRACT(MONTH FROM transaction_date) = $1 AND EXTRACT(YEAR FROM transaction_date) = $2) as max_expense_amount,
                (SELECT COALESCE(payee, '') || ' - ' || COALESCE(notes, '') FROM expense_transactions 
                 WHERE EXTRACT(MONTH FROM transaction_date) = $1 AND EXTRACT(YEAR FROM transaction_date) = $2 
                 ORDER BY amount DESC LIMIT 1) as max_expense_title
        `, [month, year]);

        // 3. Arrears Summary
        const arrearsSummary = await query(`
            SELECT 
                COALESCE(SUM(a.total_arrears), 0) as total_arrears,
                COUNT(m.id) FILTER (WHERE a.total_arrears > 0) as overdue_units
            FROM members m
            LEFT JOIN arrears a ON m.id = a.member_id
            WHERE m.status = 'active'
        `);

        // 4. Monthly Trend (for Chart - last 12 months)
        const chartData = await query(`
            SELECT 
                EXTRACT(MONTH FROM transaction_date) as month_num,
                EXTRACT(YEAR FROM transaction_date) as year_num,
                SUM(amount) as amount,
                'income' as type
            FROM income_transactions
            WHERE transaction_date >= NOW() - INTERVAL '12 months'
            GROUP BY year_num, month_num
            UNION ALL
            SELECT 
                EXTRACT(MONTH FROM transaction_date) as month_num,
                EXTRACT(YEAR FROM transaction_date) as year_num,
                SUM(amount) as amount,
                'expense' as type
            FROM expense_transactions
            WHERE transaction_date >= NOW() - INTERVAL '12 months'
            GROUP BY year_num, month_num
            ORDER BY year_num, month_num
        `);

        // 5. Category Breakdowns for this month
        const expenseBreakdown = await query(`
            SELECT 
                c.cat_name,
                COALESCE(SUM(e.amount), 0) as total
            FROM categories c
            LEFT JOIN expense_transactions e ON c.id = e.category_id 
                AND EXTRACT(MONTH FROM e.transaction_date) = $1 
                AND EXTRACT(YEAR FROM e.transaction_date) = $2
            WHERE c.type = 'expenditure'
            GROUP BY c.id, c.cat_name
            HAVING SUM(e.amount) > 0
            ORDER BY total DESC
        `, [month, year]);

        // 6. Recent Transactions
        const recentTransactions = await query(`
            (
                SELECT 
                    'income' as type,
                    i.id,
                    i.amount,
                    i.transaction_date,
                    COALESCE(m.name, i.notes) as title,
                    c.cat_name as category,
                    m.unit_number
                FROM income_transactions i
                LEFT JOIN members m ON i.member_id = m.id
                LEFT JOIN categories c ON i.category_id = c.id
            )
            UNION ALL
            (
                SELECT 
                    'expense' as type,
                    e.id,
                    e.amount,
                    e.transaction_date,
                    COALESCE(e.payee, e.notes) as title,
                    c.cat_name as category,
                    NULL as unit_number
                FROM expense_transactions e
                LEFT JOIN categories c ON e.category_id = c.id
            )
            ORDER BY transaction_date DESC
            LIMIT 10
        `);

        return NextResponse.json({
            success: true,
            overall: overallMetrics.rows[0],
            monthly: monthlyMetrics.rows[0],
            arrears: arrearsSummary.rows[0],
            chart: chartData.rows,
            breakdown: expenseBreakdown.rows,
            recent: recentTransactions.rows
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        return NextResponse.json({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}
