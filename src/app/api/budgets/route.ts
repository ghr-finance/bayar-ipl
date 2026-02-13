import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// GET: Fetch activity budgets
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const year = searchParams.get('year');
        const status = searchParams.get('status');

        let query = `
            SELECT 
                ab.*,
                (ab.total_budget - ab.total_spent) as remaining_budget,
                CASE 
                    WHEN ab.total_budget > 0 
                    THEN ROUND((ab.total_spent / ab.total_budget * 100), 2)
                    ELSE 0 
                END as utilization_percentage
            FROM activity_budgets ab
            WHERE 1=1
        `;
        const params: any[] = [];
        let paramIndex = 1;

        if (year) {
            query += ` AND ab.budget_year = $${paramIndex}`;
            params.push(year);
            paramIndex++;
        }

        if (status) {
            query += ` AND ab.status = $${paramIndex}`;
            params.push(status);
            paramIndex++;
        }

        query += ' ORDER BY ab.budget_year DESC, ab.budget_month DESC, ab.created_at DESC';

        const result = await pool.query(query, params);

        return NextResponse.json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });
    } catch (error: any) {
        console.error('Error fetching budgets:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

// POST: Create activity budget
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            activity_name,
            description,
            budget_year,
            budget_month,
            total_budget,
            start_date,
            end_date,
            items,
            created_by
        } = body;

        // Validate required fields
        if (!activity_name || !budget_year || !total_budget) {
            return NextResponse.json(
                { success: false, error: 'Activity name, year, and budget are required' },
                { status: 400 }
            );
        }

        // Generate budget code
        const codeResult = await pool.query(
            `SELECT COALESCE(MAX(CAST(SUBSTRING(budget_code FROM 5) AS INTEGER)), 0) + 1 as next_num
             FROM activity_budgets 
             WHERE budget_code LIKE 'BDG-%'`
        );
        const budgetCode = `BDG-${String(codeResult.rows[0].next_num).padStart(6, '0')}`;

        // Start transaction
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Insert budget
            const budgetQuery = `
                INSERT INTO activity_budgets (
                    budget_code, activity_name, description, budget_year, budget_month,
                    total_budget, start_date, end_date, created_by
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                RETURNING *
            `;

            const budgetResult = await client.query(budgetQuery, [
                budgetCode,
                activity_name,
                description || null,
                budget_year,
                budget_month || null,
                total_budget,
                start_date || null,
                end_date || null,
                created_by || 'system'
            ]);

            const budgetId = budgetResult.rows[0].id;

            // Insert budget items if provided
            if (items && Array.isArray(items) && items.length > 0) {
                const itemQuery = `
                    INSERT INTO budget_items (
                        budget_id, item_name, description, category_id,
                        estimated_amount, quantity, unit_price, notes
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                `;

                for (const item of items) {
                    await client.query(itemQuery, [
                        budgetId,
                        item.item_name,
                        item.description || null,
                        item.category_id || null,
                        item.estimated_amount,
                        item.quantity || 1,
                        item.unit_price || null,
                        item.notes || null
                    ]);
                }
            }

            await client.query('COMMIT');

            // Fetch complete budget with items
            const completeResult = await pool.query(
                `SELECT 
                    ab.*,
                    json_agg(
                        json_build_object(
                            'id', bi.id,
                            'item_name', bi.item_name,
                            'description', bi.description,
                            'estimated_amount', bi.estimated_amount,
                            'quantity', bi.quantity,
                            'unit_price', bi.unit_price
                        )
                    ) FILTER (WHERE bi.id IS NOT NULL) as items
                 FROM activity_budgets ab
                 LEFT JOIN budget_items bi ON ab.id = bi.budget_id
                 WHERE ab.id = $1
                 GROUP BY ab.id`,
                [budgetId]
            );

            return NextResponse.json({
                success: true,
                data: completeResult.rows[0],
                message: 'Activity budget created successfully'
            }, { status: 201 });

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error: any) {
        console.error('Error creating budget:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

// PUT: Update budget status
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, status, approved_by } = body;

        if (!id || !status) {
            return NextResponse.json(
                { success: false, error: 'Budget ID and status are required' },
                { status: 400 }
            );
        }

        const query = `
            UPDATE activity_budgets 
            SET status = $1, 
                approved_by = $2,
                approved_at = CASE WHEN $1 = 'approved' THEN CURRENT_TIMESTAMP ELSE approved_at END,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $3
            RETURNING *
        `;

        const result = await pool.query(query, [status, approved_by || null, id]);

        if (result.rows.length === 0) {
            return NextResponse.json(
                { success: false, error: 'Budget not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: result.rows[0],
            message: 'Budget updated successfully'
        });
    } catch (error: any) {
        console.error('Error updating budget:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
