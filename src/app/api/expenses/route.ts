import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET: Fetch expense transactions
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const categoryId = searchParams.get('categoryId');

        let sqlQuery = `
            SELECT 
                et.*,
                ec.cat_name as category_name
            FROM expense_transactions et
            JOIN categories ec ON et.category_id = ec.id
            WHERE 1=1
        `;
        const params: unknown[] = [];
        let paramIndex = 1;

        if (startDate) {
            sqlQuery += ` AND et.transaction_date >= $${paramIndex}`;
            params.push(startDate);
            paramIndex++;
        }

        if (endDate) {
            sqlQuery += ` AND et.transaction_date <= $${paramIndex}`;
            params.push(endDate);
            paramIndex++;
        }

        if (categoryId) {
            sqlQuery += ` AND et.category_id = $${paramIndex}`;
            params.push(categoryId);
            paramIndex++;
        }

        sqlQuery += ' ORDER BY et.transaction_date DESC, et.created_at DESC';

        const result = await query(sqlQuery, params);

        // Calculate total
        const total = result.rows.reduce((sum: number, row: { amount: string }) => sum + parseFloat(row.amount), 0);

        return NextResponse.json({
            success: true,
            data: result.rows,
            count: result.rows.length,
            total: total
        });
    } catch (error) {
        console.error('Error fetching expense transactions:', error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

// POST: Create expense transaction
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            category_id,
            amount,
            transaction_date,
            payment_method,
            payee,
            reference_number,
            notes,
            receipt_number,
            approved_by,
            created_by
        } = body;

        // Validate required fields
        if (!category_id || !amount) {
            return NextResponse.json(
                { success: false, error: 'Category and amount are required' },
                { status: 400 }
            );
        }

        // Generate transaction code
        const codeResult = await query(
            `SELECT COALESCE(MAX(CAST(SUBSTRING(transaction_code FROM 5) AS INTEGER)), 0) + 1 as next_num
             FROM expense_transactions 
             WHERE transaction_code LIKE 'EXP-%'`
        );
        const transactionCode = `EXP-${String(codeResult.rows[0].next_num).padStart(6, '0')}`;

        const sqlQuery = `
            INSERT INTO expense_transactions (
                transaction_code, category_id, amount, transaction_date,
                payment_method, payee, reference_number, notes, receipt_number,
                approved_by, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            RETURNING *
        `;

        const result = await query(sqlQuery, [
            transactionCode,
            category_id,
            amount,
            transaction_date || new Date(),
            payment_method || 'cash',
            payee || null,
            reference_number || null,
            notes || null,
            receipt_number || null,
            approved_by || null,
            created_by || 'system'
        ]);

        return NextResponse.json({
            success: true,
            data: result.rows[0],
            message: 'Expense transaction created successfully'
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating expense transaction:', error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
