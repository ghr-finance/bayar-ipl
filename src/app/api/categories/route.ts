import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET all categories
export async function GET() {
    try {
        const result = await query(
            'SELECT * FROM categories ORDER BY created_at DESC'
        );
        return NextResponse.json({ categories: result.rows });
    } catch (error) {
        console.error('Error fetching categories:', error);
        return NextResponse.json(
            { error: 'Failed to fetch categories' },
            { status: 500 }
        );
    }
}

// POST new category
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { catName, type } = body;

        // Validate input
        if (!catName || !type) {
            return NextResponse.json(
                { error: 'Category name and type are required' },
                { status: 400 }
            );
        }

        if (type !== 'income' && type !== 'expenditure') {
            return NextResponse.json(
                { error: 'Type must be either "income" or "expenditure"' },
                { status: 400 }
            );
        }

        // Insert new category
        const result = await query(
            'INSERT INTO categories (cat_name, type, created_at) VALUES ($1, $2, NOW()) RETURNING *',
            [catName, type]
        );

        return NextResponse.json(
            {
                message: 'Category created successfully',
                category: result.rows[0]
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Error creating category:', error);
        return NextResponse.json(
            { error: 'Failed to create category' },
            { status: 500 }
        );
    }
}

// PUT (Update) category
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, catName, type } = body;

        if (!id || !catName || !type) {
            return NextResponse.json({ error: 'ID, name and type are required' }, { status: 400 });
        }

        const result = await query(
            'UPDATE categories SET cat_name = $1, type = $2 WHERE id = $3 RETURNING *',
            [catName, type, id]
        );

        if (result.rowCount === 0) {
            return NextResponse.json({ error: 'Category not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Category updated successfully', category: result.rows[0] });
    } catch (error) {
        console.error('Error updating category:', error);
        return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
    }
}

// DELETE category
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 });
        }

        const result = await query('DELETE FROM categories WHERE id = $1', [id]);

        if (result.rowCount === 0) {
            return NextResponse.json({ error: 'Category not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Category deleted successfully' });
    } catch (error) {
        console.error('Error deleting category:', error);
        return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
    }
}
