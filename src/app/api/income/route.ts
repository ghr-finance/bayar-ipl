import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET: Fetch income transactions
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const categoryId = searchParams.get('categoryId');
        const memberId = searchParams.get('memberId');

        let sqlQuery = `
            SELECT 
                it.*,
                ic.cat_name as category_name,
                m.name as member_name,
                m.unit_number
            FROM income_transactions it
            JOIN categories ic ON it.category_id = ic.id
            LEFT JOIN members m ON it.member_id = m.id
            WHERE 1=1
        `;
        const params: unknown[] = [];
        let paramIndex = 1;

        if (startDate) {
            sqlQuery += ` AND it.transaction_date >= $${paramIndex}`;
            params.push(startDate);
            paramIndex++;
        }

        if (endDate) {
            sqlQuery += ` AND it.transaction_date <= $${paramIndex}`;
            params.push(endDate);
            paramIndex++;
        }

        if (categoryId) {
            sqlQuery += ` AND it.category_id = $${paramIndex}`;
            params.push(categoryId);
            paramIndex++;
        }

        if (memberId) {
            sqlQuery += ` AND it.member_id = $${paramIndex}`;
            params.push(memberId);
            paramIndex++;
        }

        sqlQuery += ' ORDER BY it.transaction_date DESC, it.created_at DESC';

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
        console.error('Error fetching income transactions:', error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

// POST: Create income transaction
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            member_id,
            category_id,
            amount,
            transaction_date,
            payment_method,
            reference_number,
            notes,
            receipt_number,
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
             FROM income_transactions 
             WHERE transaction_code LIKE 'INC-%'`
        );
        const transactionCode = `INC-${String(codeResult.rows[0].next_num).padStart(6, '0')}`;

        const sqlQuery = `
            INSERT INTO income_transactions (
                transaction_code, member_id, category_id, amount, transaction_date,
                payment_method, reference_number, notes, receipt_number, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *
        `;

        const result = await query(sqlQuery, [
            transactionCode,
            member_id || null,
            category_id,
            amount,
            transaction_date || new Date(),
            payment_method || 'cash',
            reference_number || null,
            notes || null,
            receipt_number || null,
            created_by || 'system'
        ]);

        return NextResponse.json({
            success: true,
            data: result.rows[0],
            message: 'Income transaction created successfully'
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating income transaction:', error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
