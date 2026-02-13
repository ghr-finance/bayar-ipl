"use client";

import React, { useState, useEffect } from "react";
import {
    Users,
    TrendingUp,
    TrendingDown,
    FileText,
    AlertCircle,
    Calendar,
    DollarSign,
    Target
} from "lucide-react";
import "./management.scss";

export default function ManagementPage() {
    const [stats, setStats] = useState({
        totalMembers: 0,
        totalIncome: 0,
        totalExpenses: 0,
        totalArrears: 0,
        membersWithArrears: 0
    });

    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        // In a real implementation, fetch data from APIs
        // This is sample data for demonstration
        setStats({
            totalMembers: 5,
            totalIncome: 15750000,
            totalExpenses: 12800000,
            totalArrears: 450000,
            membersWithArrears: 2
        });
    }, []);

    return (
        <div className="management-container">
            {/* Header */}
            <header className="management-header">
                <div>
                    <h1>Environmental Management System</h1>
                    <p>Housing Complex Financial Management</p>
                </div>
                <div className="header-date">
                    <Calendar size={18} />
                    <span>{new Date().toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    })}</span>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card income">
                    <div className="stat-icon">
                        <TrendingUp size={24} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Total Income</p>
                        <h3 className="stat-value">Rp {stats.totalIncome.toLocaleString('id-ID')}</h3>
                        <p className="stat-change positive">+12.5% from last month</p>
                    </div>
                </div>

                <div className="stat-card expense">
                    <div className="stat-icon">
                        <TrendingDown size={24} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Total Expenses</p>
                        <h3 className="stat-value">Rp {stats.totalExpenses.toLocaleString('id-ID')}</h3>
                        <p className="stat-change negative">+5.2% from last month</p>
                    </div>
                </div>

                <div className="stat-card members">
                    <div className="stat-icon">
                        <Users size={24} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Active Members</p>
                        <h3 className="stat-value">{stats.totalMembers}</h3>
                        <p className="stat-change neutral">All units occupied</p>
                    </div>
                </div>

                <div className="stat-card arrears">
                    <div className="stat-icon">
                        <AlertCircle size={24} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Total Arrears</p>
                        <h3 className="stat-value">Rp {stats.totalArrears.toLocaleString('id-ID')}</h3>
                        <p className="stat-change warning">{stats.membersWithArrears} members overdue</p>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="tabs-container">
                <button
                    className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    Overview
                </button>
                <button
                    className={`tab ${activeTab === 'income' ? 'active' : ''}`}
                    onClick={() => setActiveTab('income')}
                >
                    Income
                </button>
                <button
                    className={`tab ${activeTab === 'expenses' ? 'active' : ''}`}
                    onClick={() => setActiveTab('expenses')}
                >
                    Expenses
                </button>
                <button
                    className={`tab ${activeTab === 'members' ? 'active' : ''}`}
                    onClick={() => setActiveTab('members')}
                >
                    Members
                </button>
                <button
                    className={`tab ${activeTab === 'reports' ? 'active' : ''}`}
                    onClick={() => setActiveTab('reports')}
                >
                    Reports
                </button>
                <button
                    className={`tab ${activeTab === 'budgets' ? 'active' : ''}`}
                    onClick={() => setActiveTab('budgets')}
                >
                    Budgets
                </button>
            </div>

            {/* Content Area */}
            <div className="content-area">
                {activeTab === 'overview' && <OverviewTab />}
                {activeTab === 'income' && <IncomeTab />}
                {activeTab === 'expenses' && <ExpensesTab />}
                {activeTab === 'members' && <MembersTab />}
                {activeTab === 'reports' && <ReportsTab />}
                {activeTab === 'budgets' && <BudgetsTab />}
            </div>
        </div>
    );
}

function OverviewTab() {
    return (
        <div className="tab-content">
            <h2>System Overview</h2>

            <div className="info-grid">
                <div className="info-card">
                    <h3>Income Categories</h3>
                    <ul>
                        <li>✓ Membership Dues (Iuran Warga)</li>
                        <li>✓ Donations (Donasi)</li>
                        <li>✓ Grants (Hibah)</li>
                        <li>✓ Late Fees (Denda Keterlambatan)</li>
                    </ul>
                </div>

                <div className="info-card">
                    <h3>Expense Categories</h3>
                    <ul>
                        <li>✓ Employee Salaries</li>
                        <li>✓ Routine Maintenance</li>
                        <li>✓ Security Post Support (Pantry, Equipment, Tools)</li>
                        <li>✓ Utilities (Electricity, Water)</li>
                    </ul>
                </div>

                <div className="info-card">
                    <h3>Features</h3>
                    <ul>
                        <li>✓ Member Payment Tracking</li>
                        <li>✓ Arrears Monitoring</li>
                        <li>✓ Monthly Reports</li>
                        <li>✓ Activity Budgets</li>
                    </ul>
                </div>

                <div className="info-card">
                    <h3>Quick Actions</h3>
                    <ul>
                        <li>→ Record Income Transaction</li>
                        <li>→ Record Expense Transaction</li>
                        <li>→ Generate Monthly Report</li>
                        <li>→ Create Activity Budget</li>
                    </ul>
                </div>
            </div>

            <div className="api-info">
                <h3>API Endpoints</h3>
                <div className="endpoint-list">
                    <div className="endpoint">
                        <span className="method get">GET</span>
                        <code>/api/members</code>
                        <span>Fetch members with filters</span>
                    </div>
                    <div className="endpoint">
                        <span className="method post">POST</span>
                        <code>/api/income</code>
                        <span>Create income transaction</span>
                    </div>
                    <div className="endpoint">
                        <span className="method post">POST</span>
                        <code>/api/expenses</code>
                        <span>Create expense transaction</span>
                    </div>
                    <div className="endpoint">
                        <span className="method get">GET</span>
                        <code>/api/reports/monthly</code>
                        <span>Generate monthly report</span>
                    </div>
                    <div className="endpoint">
                        <span className="method get">GET</span>
                        <code>/api/arrears</code>
                        <span>Fetch arrears information</span>
                    </div>
                    <div className="endpoint">
                        <span className="method post">POST</span>
                        <code>/api/budgets</code>
                        <span>Create activity budget</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function IncomeTab() {
    return (
        <div className="tab-content">
            <h2>Income Management</h2>
            <p className="section-description">Track membership dues, donations, and grants</p>

            <div className="placeholder-content">
                <FileText size={48} />
                <h3>Income Tracking</h3>
                <p>Use the API endpoint <code>POST /api/income</code> to record income transactions</p>
                <p>Categories: Membership Dues, Donations, Grants, Late Fees</p>
            </div>
        </div>
    );
}

function ExpensesTab() {
    return (
        <div className="tab-content">
            <h2>Expense Management</h2>
            <p className="section-description">Track salaries, maintenance, and security support</p>

            <div className="placeholder-content">
                <DollarSign size={48} />
                <h3>Expense Tracking</h3>
                <p>Use the API endpoint <code>POST /api/expenses</code> to record expense transactions</p>
                <p>Categories: Salaries, Maintenance, Security Support (Pantry, Equipment, Tools)</p>
            </div>
        </div>
    );
}

function MembersTab() {
    return (
        <div className="tab-content">
            <h2>Member Management</h2>
            <p className="section-description">Manage residents and track payment history</p>

            <div className="placeholder-content">
                <Users size={48} />
                <h3>Member Database</h3>
                <p>Use the API endpoint <code>GET /api/members</code> to fetch member information</p>
                <p>Features: Payment tracking, Arrears monitoring, Contact management</p>
            </div>
        </div>
    );
}

function ReportsTab() {
    return (
        <div className="tab-content">
            <h2>Monthly Reports</h2>
            <p className="section-description">Generate comprehensive financial reports</p>

            <div className="placeholder-content">
                <FileText size={48} />
                <h3>Report Generation</h3>
                <p>Use the API endpoint <code>GET /api/reports/monthly?month=X&year=Y</code></p>
                <p>Includes: Income/Expense breakdown, Member payment statistics, Payment rate</p>
            </div>
        </div>
    );
}

function BudgetsTab() {
    return (
        <div className="tab-content">
            <h2>Activity Budgets</h2>
            <p className="section-description">Plan and track activity budgets</p>

            <div className="placeholder-content">
                <Target size={48} />
                <h3>Budget Planning</h3>
                <p>Use the API endpoint <code>POST /api/budgets</code> to create activity budgets</p>
                <p>Features: Multi-item budgets, Approval workflow, Budget vs Actual tracking</p>
            </div>
        </div>
    );
}
