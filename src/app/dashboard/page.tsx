"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import "./dashboard.scss";
import {
    LayoutDashboard,
    Users,
    TrendingUp,
    Wallet,
    PieChart,
    BookOpen,
    HelpCircle,
    Search,
    Bell,
    Settings,
    User,
    Plus,
    CreditCard,
    Send,
    RotateCcw,
    History,
    MoreHorizontal,
    ChevronDown,
    Edit,
    TrendingDown,
    Target,
    BarChart3,
    ArrowUpRight,
    ArrowDownRight,
    Scale,
    AlertCircle,
    Zap,
    X,
    ClipboardList,
    FileText
} from "lucide-react";

export default function Dashboard() {
    const router = useRouter();
    const [selectedPeriod, setSelectedPeriod] = useState("7d");

    return (
        <div className="dashboard-container">
            {/* Enhanced Sidebar with Labels */}
            <aside className="dash-sidebar">
                <div className="sidebar-brand">
                    <h2>ACRU</h2>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-item active">
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </div>
                    <div className="nav-item">
                        <Users size={20} />
                        <span>Accounts</span>
                    </div>
                    <div className="nav-item has-submenu">
                        <TrendingUp size={20} />
                        <span>Transactions</span>
                        <ChevronDown size={14} className="submenu-icon" />
                    </div>
                    <div className="nav-submenu">
                        <div className="nav-subitem" onClick={() => router.push('/transactions/history')} style={{ cursor: 'pointer' }}>History</div>
                        <div className="nav-subitem">Integration</div>
                        <div className="nav-subitem">Reports</div>
                    </div>
                    <div className="nav-item">
                        <Wallet size={20} />
                        <span>Cash flow</span>
                    </div>
                    <div className="nav-item">
                        <PieChart size={20} />
                        <span>Budget</span>
                    </div>
                    <div className="nav-item" onClick={() => router.push('/categories')} style={{ cursor: 'pointer' }}>
                        <Settings size={20} />
                        <span>Investments</span>
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <div className="nav-item">
                        <BookOpen size={20} />
                        <span>Learning center</span>
                    </div>
                    <div className="nav-item">
                        <HelpCircle size={20} />
                        <span>Support</span>
                    </div>
                    <div className="sidebar-collapse">
                        <ChevronDown size={16} />
                        <span>Collapse sidebar</span>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="dash-main">
                {/* Top Header */}
                <header className="dash-header">
                    <div className="search-container">
                        <Search className="search-icon" size={18} />
                        <input type="text" placeholder="Quick search" className="search-input" />
                    </div>

                    <div className="header-actions">
                        <button className="icon-btn">
                            <Bell size={20} />
                        </button>
                        <button className="icon-btn">
                            <Settings size={20} />
                        </button>
                    </div>
                </header>

                {/* Main Grid Layout */}
                <div className="dashboard-grid">
                    {/* Left Column */}
                    <div className="left-column">
                        {/* Row 1: Total Transactions for 2026 */}
                        <div className="metrics-row highlight-metrics">
                            <div className="dash-card metric-card income">
                                <div className="metric-icon"><ArrowUpRight size={24} /></div>
                                <div className="metric-details">
                                    <p className="card-label">Total Income</p>
                                    <h2 className="metric-value">$85,450</h2>
                                </div>
                            </div>
                            <div className="dash-card metric-card expense">
                                <div className="metric-icon"><ArrowDownRight size={24} /></div>
                                <div className="metric-details">
                                    <p className="card-label">Total Expenses</p>
                                    <h2 className="metric-value">$42,300</h2>
                                </div>
                            </div>
                            <div className="dash-card metric-card balance">
                                <div className="metric-icon"><Wallet size={24} /></div>
                                <div className="metric-details">
                                    <p className="card-label">Total Cash Balance</p>
                                    <h2 className="metric-value">$43,150</h2>
                                </div>
                            </div>
                        </div>

                        {/* Row 2: Transactions for this Month */}
                        <div className="metrics-row secondary-metrics">
                            <div className="dash-card metric-card net">
                                <div className="metric-details">
                                    <p className="card-label">Income - Expenses</p>
                                    <h3 className="metric-value">$3,150</h3>
                                    <span className="metric-subtext">Net gain this month</span>
                                </div>
                            </div>
                            <div className="dash-card metric-card arrears">
                                <div className="metric-details">
                                    <p className="card-label">Total Arrears (IPL)</p>
                                    <h3 className="metric-value">$1,200</h3>
                                    <span className="metric-subtext warning">12 units outstanding</span>
                                </div>
                            </div>
                            <div className="dash-card metric-card largest-expense">
                                <div className="metric-details">
                                    <p className="card-label">Largest Non-Salary Expense</p>
                                    <h3 className="metric-value">$850</h3>
                                    <span className="metric-subtext">Facility Repairs (Roof)</span>
                                </div>
                            </div>
                        </div>

                        {/* Split Lists for Mandatory & Other Expenditures */}
                        <div className="expenditure-lists-row">
                            <div className="dash-card expenditure-list-card">
                                <div className="card-header-row">
                                    <Zap size={18} className="text-amber-500" />
                                    <p className="card-title">Mandatory Expenses</p>
                                </div>
                                <div className="expense-items">
                                    <div className="expense-item-row">
                                        <span>1. Salary</span>
                                        <span className="amount">$12,000</span>
                                    </div>
                                    <div className="expense-item-row">
                                        <span>2. Electricity</span>
                                        <span className="amount">$1,200</span>
                                    </div>
                                    <div className="expense-item-row">
                                        <span>3. Pantry</span>
                                        <span className="amount">$450</span>
                                    </div>
                                    <div className="expense-item-row">
                                        <span>4. Routine Operations</span>
                                        <span className="amount">$800</span>
                                    </div>
                                </div>
                            </div>

                            <div className="dash-card expenditure-list-card">
                                <div className="card-header-row">
                                    <Scale size={18} className="text-blue-500" />
                                    <p className="card-title">Expenditures</p>
                                </div>
                                <div className="expense-items">
                                    <div className="expense-item-row">
                                        <span>1. Facility Repairs</span>
                                        <span className="amount">$2,300</span>
                                    </div>
                                    <div className="expense-item-row">
                                        <span>2. Community Activities</span>
                                        <span className="amount">$1,100</span>
                                    </div>
                                    <div className="expense-item-row">
                                        <span>3. Social Assistance</span>
                                        <span className="amount">$500</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Income Form */}
                        <div className="dash-card income-form-card">
                            <div className="card-header-row">
                                <div className="title-group">
                                    <TrendingUp size={20} className="text-green-500" />
                                    <p className="card-title">Record Income</p>
                                </div>
                            </div>
                            <form className="income-form">
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>Income Name</label>
                                        <input type="text" placeholder="e.g., Monthly IPL - Block A" />
                                    </div>
                                    <div className="form-group">
                                        <label>Income Category</label>
                                        <select>
                                            <option>Regular Income (IPL)</option>
                                            <option>Donations</option>
                                            <option>Activity Fees</option>
                                            <option>Neighborhood Association Fees</option>
                                            <option>Debt Settlement</option>
                                            <option>Payment of Arrears</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Amount ($)</label>
                                        <input type="number" placeholder="0.00" />
                                    </div>
                                    <div className="form-group">
                                        <label>Date</label>
                                        <input type="date" />
                                    </div>
                                    <div className="form-group full-width">
                                        <label>Description</label>
                                        <textarea placeholder="Details about this income..."></textarea>
                                    </div>
                                </div>
                                <button type="submit" className="submit-btn income-btn">
                                    <Plus size={18} />
                                    Record Income
                                </button>
                            </form>
                        </div>

                        {/* Expenditure Form */}
                        <div className="dash-card expenditure-form-card">
                            <div className="card-header-row">
                                <div className="title-group">
                                    <TrendingDown size={20} className="text-red-500" />
                                    <p className="card-title">Record Expenditure</p>
                                </div>
                            </div>
                            <form className="expenditure-form">
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>Expense Name</label>
                                        <input type="text" placeholder="e.g., Roof Repair" />
                                    </div>
                                    <div className="form-group">
                                        <label>Category</label>
                                        <select>
                                            <option>Mandatory Expense</option>
                                            <option>Expenditure</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Type</label>
                                        <select>
                                            <option>Salary</option>
                                            <option>Electricity</option>
                                            <option>Pantry</option>
                                            <option>Routine Operations</option>
                                            <option>Facility Repairs</option>
                                            <option>Community Activities</option>
                                            <option>Social Assistance</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Amount ($)</label>
                                        <input type="number" placeholder="0.00" />
                                    </div>
                                    <div className="form-group full-width">
                                        <label>Description</label>
                                        <textarea placeholder="Details about this expenditure..."></textarea>
                                    </div>
                                </div>
                                <button type="submit" className="submit-btn highlight">
                                    <Plus size={18} />
                                    Record Expense
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="right-column">
                        {/* Cashflow Chart */}
                        <div className="dash-card cashflow-card">
                            <div className="card-header-row">
                                <div className="card-title-with-icon">
                                    <BarChart3 size={20} className="cashflow-icon" />
                                    <p className="card-title">Cashflow</p>
                                </div>
                                <div className="cashflow-controls">
                                    <div className="chart-legend-row">
                                        <div className="legend-item">
                                            <span className="legend-dot income-primary"></span>
                                            <span>Income</span>
                                        </div>
                                        <div className="legend-item">
                                            <span className="legend-dot expenses-secondary"></span>
                                            <span>Expenses</span>
                                        </div>
                                    </div>
                                    <select className="period-dropdown-sm" defaultValue="Monthly">
                                        <option value="Daily">Daily</option>
                                        <option value="Weekly">Weekly</option>
                                        <option value="Monthly">Monthly</option>
                                        <option value="Quarterly">Quarterly</option>
                                        <option value="Yearly">Yearly</option>
                                    </select>
                                </div>
                            </div>

                            <div className="cashflow-chart-container">
                                <div className="month-bars">
                                    {[
                                        { month: 'Jan', income: 30, expense: 20 },
                                        { month: 'Feb', income: 55, expense: 35 },
                                        { month: 'Mar', income: 40, expense: 30 },
                                        { month: 'Apr', income: 35, expense: 25 },
                                        { month: 'May', income: 75, expense: 45, highlighted: true },
                                        { month: 'Jun', income: 45, expense: 35 },
                                        { month: 'July', income: 50, expense: 40 },
                                        { month: 'Aug', income: 55, expense: 45 },
                                        { month: 'Sep', income: 60, expense: 50 },
                                        { month: 'Oct', income: 40, expense: 30 },
                                        { month: 'Nov', income: 65, expense: 45 },
                                        { month: 'Dec', income: 35, expense: 25 },
                                    ].map((data, i) => (
                                        <div key={data.month} className="month-column">
                                            <div className="bar-group-stacked">
                                                <div className={`bar income-bar ${data.highlighted ? 'highlight' : ''}`} style={{ height: `${data.income}%` }}>
                                                    {data.highlighted && (
                                                        <div className="chart-tooltip">
                                                            $1,838.98
                                                        </div>
                                                    )}
                                                    {data.highlighted && <div className="bar-stripe"></div>}
                                                </div>
                                                <div className="bar expense-bar" style={{ height: `${data.expense}%` }}></div>
                                            </div>
                                            <span className="month-label">{data.month}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>


                    </div>
                </div>
            </main>
        </div>
    );
}

function GoalItem({ icon, title, current, target, color }: { icon: string, title: string, current: number, target: number, color: string }) {
    const percentage = Math.round((current / target) * 100);

    // Simple number formatter to avoid hydration mismatch
    const formatNumber = (num: number) => {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    };

    return (
        <div className="goal-item">
            <div className="goal-header">
                <div className="goal-icon">{icon}</div>
                <div className="goal-info">
                    <p className="goal-title">{title}</p>
                    <p className="goal-progress-text">${formatNumber(current)} / ${formatNumber(target)}</p>
                </div>
            </div>
            <div className="goal-progress-bar">
                <div className="goal-progress-fill" style={{ width: `${percentage}%`, backgroundColor: color }}></div>
            </div>
            <p className="goal-percentage">{percentage}% of target reached</p>
        </div>
    );
}

function ContactAvatar({ name, initials, color }: { name: string, initials: string, color: string }) {
    return (
        <div className="contact-avatar">
            <div className="contact-circle" style={{ backgroundColor: color }}>
                {initials}
            </div>
            <p className="contact-name">{name}</p>
        </div>
    );
}


