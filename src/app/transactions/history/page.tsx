"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../../components/Sidebar";
import { Resident, Category, Transaction } from "../../../types";
import "../../dashboard/dashboard.scss";
import "./history.scss";
import {
    Utensils,
    Info,
    Mail,
    Phone,
    X,
    User as UserIcon,
    Search,
    Bell,
    Settings,
    Tag,
    Calendar,
    Filter,
    ArrowUpRight,
    ArrowDownRight,
    Zap,
    Home,
    Heart,
    Briefcase,
    Wrench,
    Activity,
    DollarSign,
    Edit2,
    AlertCircle
} from "lucide-react";

// Helper function to map category names to Lucide icons
const getCategoryIcon = (categoryName: string) => {
    const lower = categoryName.toLowerCase();
    if (lower.includes('listrik') || lower.includes('electricity')) return <Zap size={20} className="text-amber-500" />;
    if (lower.includes('ipl') || lower.includes('rent') || lower.includes('sewa')) return <Home size={20} className="text-blue-500" />;
    if (lower.includes('donasi') || lower.includes('donation') || lower.includes('gift')) return <Heart size={20} className="text-pink-500" />;
    if (lower.includes('gaji') || lower.includes('salary')) return <Briefcase size={20} className="text-emerald-500" />;
    if (lower.includes('pantry') || lower.includes('makan')) return <Utensils size={20} className="text-orange-500" />;
    if (lower.includes('repair') || lower.includes('perbaikan') || lower.includes('maintenance')) return <Wrench size={20} className="text-slate-500" />;
    if (lower.includes('activity') || lower.includes('kegiatan')) return <Activity size={20} className="text-purple-500" />;

    return <DollarSign size={20} className="text-gray-500" />;
};



export default function TransactionHistoryPage() {
    const router = useRouter();

    // Filter States
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [dateRange, setDateRange] = useState("all");
    const [type, setType] = useState("");
    const [categoriesList, setCategoriesList] = useState<Category[]>([]);
    const [transactions, setTransactions] = useState<any[]>([]); // These are normalized, not strictly Transaction type yet
    const [residentsList, setResidentsList] = useState<Resident[]>([]);
    const [selectedResident, setSelectedResident] = useState<Resident | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch categories
                const catRes = await fetch('/api/categories');
                const catData = await catRes.json();
                if (catData.categories) setCategoriesList(catData.categories);

                // Fetch transactions and residents
                const [incomeRes, expenseRes, membersRes] = await Promise.all([
                    fetch('/api/income'),
                    fetch('/api/expenses'),
                    fetch('/api/members')
                ]);

                const incomeData = await incomeRes.json();
                const expenseData = await expenseRes.json();
                const membersData = await membersRes.json();

                if (membersData.data) setResidentsList(membersData.data);

                const normalizedIncome = (incomeData.data || []).map((t: any) => ({
                    id: t.id,
                    uId: `inc-${t.id}`,
                    memberId: t.member_id,
                    rawDate: new Date(t.transaction_date),
                    date: new Date(t.transaction_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
                    title: t.member_name ? `${t.member_name} (Kav ${t.unit_number})` : (t.notes || t.category_name),
                    category: t.category_name,
                    amount: Number(t.amount),
                    positive: true,
                    type: 'income'
                }));

                const normalizedExpenses = (expenseData.data || []).map((t: any) => ({
                    id: t.id,
                    uId: `exp-${t.id}`,
                    rawDate: new Date(t.transaction_date),
                    date: new Date(t.transaction_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
                    title: t.payee || t.notes || t.category_name,
                    category: t.category_name,
                    amount: Number(t.amount),
                    positive: false,
                    type: 'expense'
                }));

                const all = [...normalizedIncome, ...normalizedExpenses].sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime());
                setTransactions(all);
            } catch (error) {
                console.error("Failed to fetch data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredTransactions = useMemo(() => {
        return transactions.filter(t => {
            const safeTitle = t.title || '';
            const safeCategory = t.category || '';
            const matchesSearch = safeTitle.toLowerCase().includes(search.toLowerCase()) ||
                safeCategory.toLowerCase().includes(search.toLowerCase()) ||
                t.amount.toString().includes(search);
            const matchesCategory = category === "" || safeCategory.toLowerCase() === category.toLowerCase();
            const matchesType = type === "" || (type === "income" ? t.positive : !t.positive);

            // Basic date range logic for demo
            let matchesDate = true;
            if (dateRange !== "all") {
                const now = new Date('2026-02-10'); // Using context date
                const diffTime = Math.abs(now.getTime() - t.rawDate.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (dateRange === "7d") matchesDate = diffDays <= 7;
                else if (dateRange === "30d") matchesDate = diffDays <= 30;
                else if (dateRange === "90d") matchesDate = diffDays <= 90;
            }

            return matchesSearch && matchesCategory && matchesType && matchesDate;
        });
    }, [search, category, type, dateRange, transactions]);

    return (
        <div className="dashboard-container">
            {/* Sidebar */}
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className="dash-main">
                <header className="dash-header">
                    <div className="search-container">
                        <Search className="search-icon" size={18} />
                        <input
                            type="text"
                            placeholder="Search transactions"
                            className="search-input"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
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

                <div className="section-title-row">
                    <h3>Transaction History</h3>
                </div>

                <div className="dash-card transaction-history">
                    <div className="card-header-row">
                        <p className="card-title">
                            {filteredTransactions.length} {filteredTransactions.length === 1 ? 'Transaction' : 'Transactions'} Found
                        </p>
                    </div>

                    {/* Professional Filter Bar */}
                    <div className="filter-bar">
                        <div className="filter-group search-filter">
                            <label>Search</label>
                            <div className="filter-input-wrapper">
                                <Search className="filter-icon" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search by name, ID or amount..."
                                    className="filter-control"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="filter-group">
                            <label>Category</label>
                            <div className="filter-input-wrapper">
                                <Tag className="filter-icon" size={16} />
                                <select
                                    className="filter-control"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                >
                                    <option value="">All Categories</option>
                                    {categoriesList.map((cat) => (
                                        <option key={cat.id} value={cat.cat_name}>
                                            {cat.cat_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="filter-group">
                            <label>Date Range</label>
                            <div className="filter-input-wrapper">
                                <Calendar className="filter-icon" size={16} />
                                <select
                                    className="filter-control"
                                    value={dateRange}
                                    onChange={(e) => setDateRange(e.target.value)}
                                >
                                    <option value="all">All Time</option>
                                    <option value="7d">Last 7 days</option>
                                    <option value="30d">Last 30 days</option>
                                    <option value="90d">Last 90 days</option>
                                </select>
                            </div>
                        </div>

                        <div className="filter-group">
                            <label>Type</label>
                            <div className="filter-input-wrapper">
                                <Filter className="filter-icon" size={16} />
                                <select
                                    className="filter-control"
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                >
                                    <option value="">All Types</option>
                                    <option value="income">Income</option>
                                    <option value="expense">Expense</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="transactions-grid">
                        {filteredTransactions.length > 0 ? (
                            filteredTransactions.map(t => (
                                <TransactionItem
                                    key={t.uId}
                                    icon={getCategoryIcon(t.category)}
                                    title={t.title}
                                    category={t.category}
                                    date={t.date}
                                    amount={`${t.positive ? '+' : '-'}Rp ${t.amount.toLocaleString('id-ID')}`}
                                    positive={t.positive}
                                    memberId={t.memberId}
                                    onDetailClick={() => {
                                        const res = residentsList.find(r => r.id === t.memberId);
                                        if (res) setSelectedResident(res);
                                    }}
                                />
                            ))
                        ) : (
                            <div className="no-transactions">
                                <p>No transactions match your filters.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Resident Detail Modal */}
                {selectedResident && (() => {
                    const resTransactions = transactions.filter(t => t.memberId === selectedResident.id);
                    const totalIncome = resTransactions.reduce((sum, t) => sum + t.amount, 0);

                    return (
                        <div className="modal-overlay" onClick={() => setSelectedResident(null)}>
                            <div className="modal-container resident-detail-modal" onClick={e => e.stopPropagation()}>
                                <div className="modal-header">
                                    <div className="title-group">
                                        <UserIcon size={20} className="text-blue-500" />
                                        <h3 className="card-title">Informasi Detail Warga</h3>
                                    </div>
                                    <button className="modal-close" onClick={() => setSelectedResident(null)}>
                                        <X size={20} />
                                    </button>
                                </div>
                                <div className="modal-content">
                                    <div className="flex flex-col gap-6">
                                        {/* Header Info */}
                                        <div className="resident-header">
                                            <div className="avatar-circle">
                                                {selectedResident.name.charAt(0)}
                                            </div>
                                            <h4>{selectedResident.name}</h4>
                                            <p>Unit Kavling {selectedResident.unit_number}</p>
                                        </div>

                                        {/* Detailed Stats Cards */}
                                        <div className="stats-grid-mini">
                                            <div className="stat-box">
                                                <p className="label">Total Pemasukan</p>
                                                <p className="value">Rp {totalIncome.toLocaleString('id-ID')}</p>
                                            </div>
                                            <div className={`stat-box arrears ${(selectedResident.total_arrears || 0) > 0 ? '' : 'none'}`}>
                                                <p className="label">Total Tunggakan</p>
                                                <p className="value">
                                                    Rp {Number(selectedResident.total_arrears || 0).toLocaleString('id-ID')}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Transaction History Table */}
                                        <div className="transaction-history-mini">
                                            <div className="table-head">
                                                <span>No.</span>
                                                <span>Bulan</span>
                                                <span>Kategori</span>
                                                <span className="text-right">Nominal</span>
                                                <span></span>
                                            </div>
                                            <div className="table-body">
                                                {resTransactions.length > 0 ? (
                                                    resTransactions.map((t, idx) => {
                                                        const mName = t.rawDate.toLocaleDateString('id-ID', { month: 'long' });
                                                        return (
                                                            <div key={t.uId} className="table-row">
                                                                <span className="col-num">{idx + 1}</span>
                                                                <span>{mName}</span>
                                                                <span className="col-cat">{t.category}</span>
                                                                <span className="col-amt">Rp {t.amount.toLocaleString('id-ID')}</span>
                                                                <button className="edit-btn">
                                                                    <Edit2 size={14} />
                                                                </button>
                                                            </div>
                                                        );
                                                    })
                                                ) : (
                                                    <div className="empty-state-text">
                                                        Belum ada riwayat transaksi
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Personal Info */}
                                        <div className="contact-info-list">
                                            <div className="contact-info-item">
                                                <div className="icon"><Mail size={18} /></div>
                                                <div className="info">
                                                    <p className="label">Email</p>
                                                    <p className="text">{selectedResident.email || 'Tidak ada email'}</p>
                                                </div>
                                            </div>
                                            <div className="contact-info-item">
                                                <div className="icon"><Phone size={18} /></div>
                                                <div className="info">
                                                    <p className="label">No. Telepon</p>
                                                    <p className="text">{selectedResident.phone || 'Tidak ada telepon'}</p>
                                                </div>
                                            </div>
                                            <div className="contact-info-item">
                                                <div className="icon"><Calendar size={18} /></div>
                                                <div className="info">
                                                    <p className="label">Tanggal Bergabung</p>
                                                    <p className="text">
                                                        {selectedResident.join_date ? new Date(selectedResident.join_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Arrears Alert if any */}
                                        {(selectedResident.total_arrears || 0) > 0 && (
                                            <div className="arrears-alert">
                                                <AlertCircle size={20} className="alert-icon" />
                                                <div className="alert-content">
                                                    <p className="alert-title">
                                                        Perhatian: Tunggakan Terdeteksi
                                                    </p>
                                                    <p className="alert-text">
                                                        Warga ini memiliki tunggakan selama {selectedResident.months_overdue || 0} bulan.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        <button
                                            onClick={() => router.push('/members')}
                                            className="submit-btn highlight mt-2"
                                        >
                                            Kelola Warga Lengkap
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })()}
            </main>
        </div>
    );
}

function TransactionItem({ icon, title, category, date, amount, positive, memberId, onDetailClick }: {
    icon: React.ReactNode, title: string, category: string, date: string, amount: string, positive: boolean, memberId?: number, onDetailClick?: () => void
}) {
    return (
        <div className="transaction-card-item">
            <div className="card-top">
                <div className="transaction-icon">{icon}</div>
                <div className={`status-badge ${positive ? 'positive' : 'negative'}`}>
                    {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {positive ? 'Credit' : 'Debit'}
                </div>
            </div>
            <div className="card-middle">
                <p className="transaction-title">{title}</p>
                <p className="transaction-category">{category}</p>
            </div>
            <div className="card-bottom">
                <div className="flex flex-col gap-1">
                    <p className="transaction-date">{date}</p>
                    {memberId && (
                        <button className="detail-btn" onClick={onDetailClick}>
                            <Info size={12} />
                            <span>Detail</span>
                        </button>
                    )}
                </div>
                <p className={`transaction-amount ${positive ? 'positive' : 'negative'}`}>{amount}</p>
            </div>
        </div>
    );
}
