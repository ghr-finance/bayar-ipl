import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET: Fetch all members with optional filters
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status') || 'active';
        const search = searchParams.get('search');

        let sqlQuery = `
            SELECT 
                m.*,
                COALESCE(a.total_arrears, 0) as total_arrears,
                COALESCE(a.months_overdue, 0) as months_overdue,
                a.last_payment_date
            FROM members m
            LEFT JOIN arrears a ON m.id = a.member_id
            WHERE m.status = $1
        `;
        const params: unknown[] = [status];
        let paramIndex = 2;

        if (search) {
            sqlQuery += ` AND (m.name ILIKE $${paramIndex})`;
            params.push(`%${search}%`);
            paramIndex++;
        }

        sqlQuery += ' ORDER BY NULLIF(regexp_replace(m.unit_number, \'\\D\', \'\', \'g\'), \'\')::int';

        const result = await query(sqlQuery, params);

        return NextResponse.json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });
    } catch (error) {
        console.error('Error fetching members:', error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

// POST: Create new member
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            name,
            unit_number,
            email,
            monthly_dues,
            join_date
        } = body;

        // Validate required fields
        if (!name || !unit_number || !monthly_dues) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            );
        }

        const sqlQuery = `
            INSERT INTO members (
                name, unit_number, email, monthly_dues, join_date
            ) VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;

        const result = await query(sqlQuery, [
            name,
            unit_number,
            email || null,
            monthly_dues,
            join_date || new Date()
        ]);

        return NextResponse.json({
            success: true,
            data: result.rows[0],
            message: 'Member created successfully'
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating member:', error);

        // Handle unique constraint violation (using a standard way if possible, or checking code)
        const dbError = error as { code?: string, message?: string };
        if (dbError.code === '23505') {
            return NextResponse.json(
                { success: false, error: 'Member already exists' },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { success: false, error: dbError.message || 'Unknown error' },
            { status: 500 }
        );
    }
}

// PUT: Update member
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, ...updateData } = body;

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'Member ID is required' },
                { status: 400 }
            );
        }

        const fields = Object.keys(updateData);
        const values = Object.values(updateData);

        const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');

        const sqlQuery = `
            UPDATE members 
            SET ${setClause}, updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
        `;

        const result = await query(sqlQuery, [id, ...values]);

        if (result.rows.length === 0) {
            return NextResponse.json(
                { success: false, error: 'Member not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: result.rows[0],
            message: 'Member updated successfully'
        });
    } catch (error) {
        console.error('Error updating member:', error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

// DELETE: Soft delete member (set status to inactive)
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'Member ID is required' },
                { status: 400 }
            );
        }

        const sqlQuery = `
            UPDATE members 
            SET status = 'inactive', updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
        `;

        const result = await query(sqlQuery, [id]);

        if (result.rows.length === 0) {
            return NextResponse.json(
                { success: false, error: 'Member not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: result.rows[0],
            message: 'Member deactivated successfully'
        });
    } catch (error) {
        console.error('Error deleting member:', error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
