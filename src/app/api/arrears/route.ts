import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// GET: Fetch arrears information
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const memberId = searchParams.get('memberId');
        const minAmount = searchParams.get('minAmount');

        let query = `
            SELECT 
                a.*,
                m.name,
                m.unit_number,
                m.monthly_dues
            FROM arrears a
            JOIN members m ON a.member_id = m.id
            WHERE m.status = 'active'
        `;
        const params: any[] = [];
        let paramIndex = 1;

        if (memberId) {
            query += ` AND a.member_id = $${paramIndex}`;
            params.push(memberId);
            paramIndex++;
        }

        if (minAmount) {
            query += ` AND a.total_arrears >= $${paramIndex}`;
            params.push(minAmount);
            paramIndex++;
        }

        query += ' ORDER BY a.total_arrears DESC, a.months_overdue DESC';

        const result = await pool.query(query, params);

        // Calculate totals
        const totalArrears = result.rows.reduce((sum, row) => sum + parseFloat(row.total_arrears), 0);
        const totalMembers = result.rows.length;

        return NextResponse.json({
            success: true,
            data: result.rows,
            summary: {
                total_members_with_arrears: totalMembers,
                total_arrears_amount: totalArrears
            }
        });
    } catch (error: any) {
        console.error('Error fetching arrears:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

// POST: Calculate arrears for a member or all members
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { member_id } = body;

        if (member_id) {
            // Calculate for specific member
            await pool.query('SELECT calculate_member_arrears($1)', [member_id]);

            const result = await pool.query(
                `SELECT a.*, m.name 
                 FROM arrears a 
                 JOIN members m ON a.member_id = m.id 
                 WHERE a.member_id = $1`,
                [member_id]
            );

            return NextResponse.json({
                success: true,
                data: result.rows[0],
                message: 'Arrears calculated successfully'
            });
        } else {
            // Calculate for all active members
            const members = await pool.query(
                'SELECT id FROM members WHERE status = $1',
                ['active']
            );

            for (const member of members.rows) {
                await pool.query('SELECT calculate_member_arrears($1)', [member.id]);
            }

            return NextResponse.json({
                success: true,
                message: `Arrears calculated for ${members.rows.length} members`
            });
        }
    } catch (error: any) {
        console.error('Error calculating arrears:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
