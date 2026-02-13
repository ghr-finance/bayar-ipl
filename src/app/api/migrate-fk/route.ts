import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
    try {
        // Fix income_transactions FK
        await query(`
            ALTER TABLE income_transactions 
            DROP CONSTRAINT IF EXISTS income_transactions_category_id_fkey
        `);

        await query(`
            ALTER TABLE income_transactions 
            ADD CONSTRAINT income_transactions_category_id_fkey 
            FOREIGN KEY (category_id) REFERENCES categories(id)
        `);

        // Fix expense_transactions FK (assuming similar issue)
        await query(`
            ALTER TABLE expense_transactions 
            DROP CONSTRAINT IF EXISTS expense_transactions_category_id_fkey
        `);

        await query(`
            ALTER TABLE expense_transactions 
            ADD CONSTRAINT expense_transactions_category_id_fkey 
            FOREIGN KEY (category_id) REFERENCES categories(id)
        `);

        return NextResponse.json({ message: 'Migration successful' });
    } catch (error: any) {
        console.error('Migration failed:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
