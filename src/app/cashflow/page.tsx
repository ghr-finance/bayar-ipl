"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import { DashboardStats } from "../../types";
import "../dashboard/dashboard.scss";
import "./cashflow.scss";
import {
    Wallet,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    BarChart3,
    Calendar,
    PieChart,
    Activity,
    ChevronDown,
    Search,
    ArrowRight,
    Users,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function CashflowPage() {
    const router = useRouter();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/dashboard-stats?month=${selectedMonth}`);
            const data = await res.json();
            if (data.success) {
                setStats(data);
            }
        } catch (error) {
            console.error("Failed to fetch cashflow data:", error);
        } finally {
            setLoading(false);
        }
    }, [selectedMonth]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handlePrevMonth = () => {
        setSelectedMonth(prev => prev === 1 ? 12 : prev - 1);
    };

    const handleNextMonth = () => {
        setSelectedMonth(prev => prev === 12 ? 1 : prev + 1);
    };

    const totalIncome = Number(stats?.overall?.total_income || 0);
    const totalExpense = Number(stats?.overall?.total_expense || 0);
    const balance = totalIncome - totalExpense;

    const monthIncome = Number(stats?.monthly?.month_income || 0);
    const monthExpense = Number(stats?.monthly?.month_expense || 0);
    const monthNet = monthIncome - monthExpense;

    return (
        <div className="dashboard-container">
            <Sidebar />
            <main className="dash-main cashflow-container">
                <header className="dash-header">
                    <div className="search-container">
                        <Search className="search-icon" size={18} />
                        <input type="text" placeholder="Pencarian cepat" className="search-input" />
                    </div>

                    <div className="header-actions">
                        <button className="action-btn-primary resident" onClick={() => router.push('/members')}>
                            <Users size={16} />
                            <span>Kelola Warga</span>
                        </button>
                        <div className="v-divider"></div>
                        <div className="date-filter-pill">
                            <button className="month-nav-btn" onClick={handlePrevMonth} title="Previous Month">
                                <ChevronLeft size={16} />
                            </button>
                            <Calendar size={16} />
                            <span className='month-name'>{new Date(2026, selectedMonth - 1).toLocaleDateString('id-ID', { month: 'long' })} 2026</span>
                            <button className="month-nav-btn" onClick={handleNextMonth} title="Next Month">
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                </header>

                <div className="section-title-row mt-2">
                    <h3>Ringkasan Arus Kas</h3>
                </div>

                {/* Summary Section */}
                <div className="metrics-row">
                    <div className="dash-card metric-card">
                        <div className="metric-icon income">
                            <ArrowUpRight size={24} />
                        </div>
                        <div className="metric-details">
                            <p className="card-label">Total Pemasukan</p>
                            <h3 className="metric-value">{formatCurrency(totalIncome)}</h3>
                            <span className="metric-sub income">Tahun 2026</span>
                        </div>
                    </div>
                    <div className="dash-card metric-card">
                        <div className="metric-icon expense">
                            <ArrowDownRight size={24} />
                        </div>
                        <div className="metric-details">
                            <p className="card-label">Total Pengeluaran</p>
                            <h3 className="metric-value">{formatCurrency(totalExpense)}</h3>
                            <span className="metric-sub expense">Tahun 2026</span>
                        </div>
                    </div>
                    <div className="dash-card metric-card">
                        <div className="metric-icon balance">
                            <Wallet size={24} />
                        </div>
                        <div className="metric-details">
                            <p className="card-label">Saldo Kas</p>
                            <h3 className="metric-value">{formatCurrency(balance)}</h3>
                            <span className="metric-sub balance">Saldo Tersedia</span>
                        </div>
                    </div>
                </div>

                <div className="cashflow-grid">
                    {/* Left Column: Visual Analytics */}
                    <div className="left-column flex flex-col gap-6">
                        <div className="dash-card p-6">
                            <div className="card-header-with-legend">
                                <div className="card-title-group">
                                    <BarChart3 size={20} className="text-purple-600" />
                                    <p className="card-title">Tren Arus Kas Bulanan</p>
                                </div>
                                <div className="chart-legend">
                                    <div className="legend-item">
                                        <span className="dot income"></span>
                                        <span>Pemasukan</span>
                                    </div>
                                    <div className="legend-item">
                                        <span className="dot expense"></span>
                                        <span>Pengeluaran</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mini-chart-container">
                                {(() => {
                                    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
                                    const chartMap = months.reduce((acc: any, m, i) => {
                                        acc[i + 1] = { month: m, income: 0, expense: 0 };
                                        return acc;
                                    }, {});

                                    stats?.chart?.forEach((item: any) => {
                                        const m = parseInt(item.month_num);
                                        if (chartMap[m]) {
                                            if (item.type === 'income') chartMap[m].income = Number(item.amount);
                                            else chartMap[m].expense = Number(item.amount);
                                        }
                                    });

                                    const maxAmount = Math.max(...Object.values(chartMap).map((m: any) => Math.max(m.income, m.expense, 100000)));

                                    return Object.values(chartMap).map((m: any, idx) => (
                                        <div key={idx} className="chart-bar-group">
                                            <div className="bars">
                                                <div className="bar income" style={{
                                                    height: `${(m.income / maxAmount) * 100}%`,
                                                    opacity: idx + 1 === selectedMonth ? 1 : 0.4
                                                }}></div>
                                                <div className="bar expense" style={{
                                                    height: `${(m.expense / maxAmount) * 100}%`,
                                                    opacity: idx + 1 === selectedMonth ? 1 : 0.4
                                                }}></div>
                                            </div>
                                            <span className={`bar-label ${idx + 1 === selectedMonth ? 'active' : ''}`}>{m.month}</span>
                                        </div>
                                    ));
                                })()}
                            </div>
                        </div>

                        {/* Recent Transactions Card */}
                        <div className="dash-card p-6">
                            <div className="card-header-row mb-6 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <Activity size={18} className="text-blue-500" />
                                    <p className="card-title">Transaksi Terakhir</p>
                                </div>
                                <button
                                    onClick={() => router.push('/transactions/history')}
                                    className="text-link flex items-center gap-1"
                                >
                                    Lihat Semua <ArrowRight size={14} />
                                </button>
                            </div>
                            <div className="transaction-list-recent">
                                {stats?.recent?.slice(0, 5).map((t: any, idx: number) => {
                                    const isLarge = Number(t.amount) >= 500000;
                                    return (
                                        <div key={idx} className={`transaction-mini-item ${isLarge ? 'highlight' : ''}`}>
                                            <div className="item-left">
                                                <div className={`type-icon ${t.type === 'income' ? 'income' : 'expense'}`}>
                                                    {t.type === 'income' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                                                </div>
                                                <div className="info">
                                                    <p className="title">{t.title}</p>
                                                    <p className="meta">{t.category} • {new Date(t.transaction_date).toLocaleDateString('id-ID')}</p>
                                                </div>
                                            </div>
                                            <p className={`item-amount ${t.type === 'income' ? 'income' : 'expense'}`}>
                                                {t.type === 'income' ? '+' : '-'} {formatCurrency(Number(t.amount))}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Allocation & Statistics */}
                    <div className="right-column flex flex-col gap-6">
                        <div className="dash-card p-6">
                            <div className="card-header-row mb-6">
                                <div className="flex items-center gap-3">
                                    <PieChart size={18} className="text-amber-500" />
                                    <p className="card-title">Alokasi Bulan Ini</p>
                                </div>
                            </div>
                            <div className="allocation-list">
                                {stats?.breakdown?.map((item: any, idx: number) => {
                                    const percentage = (item.total / (monthExpense || 1)) * 100;
                                    return (
                                        <div key={idx} className="allocation-item">
                                            <div className="item-label-row">
                                                <span>{idx + 1}. {item.cat_name}</span>
                                                <span>{formatCurrency(Number(item.total))}</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div className={`progress-fill ${idx === 0 ? 'primary' : (idx === 1 ? 'secondary' : '')}`} style={{
                                                    width: `${percentage}%`
                                                }}></div>
                                            </div>
                                        </div>
                                    );
                                })}
                                {!stats?.breakdown?.length && (
                                    <div className="empty-state-text">
                                        Belum ada data bulan ini
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="dash-card p-6 bg-slate-50 border-dashed">
                            <div className="flex items-center gap-3 mb-5">
                                <TrendingUp size={20} className="text-blue-500" />
                                <p className="card-title">Ringkasan Operasional</p>
                            </div>
                            <div className="operational-summary">
                                <div className="summary-row">
                                    <span className="label">Status Bulan Ini</span>
                                    <span className={`value ${monthNet >= 0 ? 'surplus' : 'deficit'}`}>
                                        {monthNet >= 0 ? 'Surplus' : 'Defisit'}
                                    </span>
                                </div>
                                <div className="summary-row">
                                    <span className="label">Unit Menunggak</span>
                                    <span className="value">{stats?.arrears?.overdue_units || 0} Unit</span>
                                </div>
                                <div className="summary-row">
                                    <span className="label">Rasio Pengeluaran</span>
                                    <span className="value">
                                        {((monthExpense / (monthIncome || 1)) * 100).toFixed(1)}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
