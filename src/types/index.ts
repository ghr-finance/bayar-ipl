export interface Resident {
    id: number | string;
    name: string;
    unit_number: string;
    email?: string;
    phone?: string;
    monthly_dues: number;
    join_date?: string;
    total_arrears?: number;
    months_overdue?: number;
}

export interface Category {
    id: number;
    cat_name: string;
    type: 'income' | 'expenditure';
}

export interface DashboardStats {
    overall: {
        total_income: number;
        total_expense: number;
    };
    monthly: {
        month_income: number;
        month_expense: number;
        max_expense_amount: number;
        max_expense_title: string;
    };
    arrears: {
        total_arrears: number;
        overdue_units: number;
    };
    chart: Array<{
        month_num: string;
        type: string;
        amount: number | string;
    }>;
    breakdown: Array<{
        cat_name: string;
        total: number | string;
    }>;
    recent?: Array<{
        id: number;
        type: 'income' | 'expenditure';
        amount: number;
        transaction_date: string;
        category_name: string;
        member_name?: string;
        notes?: string;
    }>;
    success?: boolean;
}

export interface Transaction {
    id: number;
    uId: string;
    memberId?: number | string;
    date: string;
    rawDate: Date;
    title: string;
    category: string;
    amount: number;
    positive: boolean;
    type: 'income' | 'expenditure';
}
