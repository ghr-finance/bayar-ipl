"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";
import { Resident, Category, DashboardStats } from "../types";
import "./dashboard/dashboard.scss";
import {
  Users,
  TrendingUp,
  Wallet,
  PieChart,
  Search,
  Bell,
  Settings,
  User,
  Plus,
  TrendingDown,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  X,
  CheckCircle,
} from "lucide-react";

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export default function Home() {
  const router = useRouter();
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);


  // Alert State
  const [alertState, setAlertState] = useState<{ isOpen: boolean, message: string, type: 'success' | 'error' }>({
    isOpen: false,
    message: '',
    type: 'success'
  });

  const showAlert = (message: string, type: 'success' | 'error') => {
    setAlertState({ isOpen: true, message, type });
  };

  const closeAlert = () => {
    setAlertState(prev => ({ ...prev, isOpen: false }));
  };
  const fetchData = React.useCallback(async () => {
    setLoading(true);
    try {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();

      const [residentsRes, categoriesRes, statsRes] = await Promise.all([
        fetch('/api/members'),
        fetch('/api/categories'),
        fetch(`/api/dashboard-stats?month=${month}&year=${year}`)
      ]);

      if (residentsRes.ok) {
        const data = await residentsRes.json();
        setResidents(data.data || []);
      }

      if (categoriesRes.ok) {
        const data = await categoriesRes.json();
        const cats = data.categories || [];
        setCategories(cats);

        // Set default categories for forms once loaded if not already set
        setIncomeForm(prev => {
          if (prev.category) return prev;
          const firstIncome = cats.find((c: any) => c.type === 'income');
          return firstIncome ? { ...prev, category: firstIncome.cat_name } : prev;
        });

        setExpenseForm(prev => {
          if (prev.category) return prev;
          const firstExpense = cats.find((c: any) => c.type === 'expenditure');
          return firstExpense ? { ...prev, category: firstExpense.cat_name } : prev;
        });
      }

      if (statsRes.ok) {
        const data = await statsRes.json();
        if (data.success) {
          setStats(data);
        }
      }

    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Fetch
  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Form State for Income
  const [incomeForm, setIncomeForm] = useState({
    resident_id: '',
    name: '', // We might still keep this for manual entry if needed, or derived from resident
    category: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const handleIncomeChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setIncomeForm(prev => ({ ...prev, [name]: value }));
  };

  const handleAddIncomePreset = (amount: number) => {
    setIncomeForm(prev => ({
      ...prev,
      amount: String((Number(prev.amount) || 0) + amount)
    }));
  };


  // Form State for Expenditure
  const [expenseForm, setExpenseForm] = useState({
    name: '',
    category: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const handleExpenseChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setExpenseForm(prev => ({ ...prev, [name]: value }));
  };

  // Placeholder removed, will use dynamic categories from DB

  const handleIncomeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!incomeForm.amount) {
      showAlert("Mohon isi jumlah pemasukan", "error");
      return;
    }

    try {
      const selectedCategory = categories.find(c => c.cat_name === incomeForm.category && c.type === 'income');

      if (!selectedCategory) {
        alert("Kategori tidak valid. Mohon pilih kategori yang tersedia.");
        return;
      }

      const payload = {
        member_id: incomeForm.resident_id || null,
        category_id: selectedCategory.id,
        amount: incomeForm.amount,
        transaction_date: incomeForm.date,
        notes: incomeForm.description,
        created_by: 'system'
      };

      const response = await fetch('/api/income', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        showAlert("Pemasukan berhasil dicatat!", "success");
        setShowIncomeModal(false);
        const firstIncome = categories.find(c => c.type === 'income');
        setIncomeForm({
          resident_id: '',
          name: '',
          category: firstIncome ? firstIncome.cat_name : '',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          description: ''
        });
        fetchData(); // Refresh the dashboard stats
      } else {
        showAlert(`Gagal: ${result.error || 'Terjadi kesalahan'}`, "error");
      }
    } catch (error) {
      console.error("Error submitting income:", error);
      showAlert("Terjadi kesalahan sistem saat menyimpan pemasukan.", "error");
    }
  };

  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!expenseForm.amount) {
      showAlert("Mohon isi jumlah pengeluaran", "error");
      return;
    }

    try {
      const selectedCategory = categories.find(c => c.cat_name === expenseForm.category && c.type === 'expenditure');

      if (!selectedCategory) {
        alert("Kategori tidak valid. Mohon pilih kategori yang tersedia.");
        return;
      }

      const payload = {
        category_id: selectedCategory.id,
        amount: expenseForm.amount,
        payee: expenseForm.name,
        notes: expenseForm.description,
        transaction_date: expenseForm.date,
        approved_by: 'system',
        created_by: 'system'
      };

      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        showAlert("Pengeluaran berhasil dicatat!", "success");
        setShowExpenseModal(false);
        const firstExpense = categories.find(c => c.type === 'expenditure');
        setExpenseForm({
          name: '',
          category: firstExpense ? firstExpense.cat_name : '',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          description: ''
        });
        fetchData(); // Refresh the dashboard stats
      } else {
        showAlert(`Gagal: ${result.error || 'Terjadi kesalahan'}`, "error");
      }
    } catch (error) {
      console.error("Error submitting expense:", error);
      showAlert("Terjadi kesalahan sistem saat menyimpan pengeluaran.", "error");
    }
  };

  return (
    <div className="dashboard-container">
      {/* Enhanced Sidebar with Labels */}
      <Sidebar />

      {/* Main Content */}
      <main className="dash-main">
        {/* Top Header */}
        <header className="dash-header">
          <div className="search-container">
            <Search className="search-icon" size={18} />
            <input type="text" placeholder="Pencarian cepat" className="search-input" />
          </div>

          <div className="header-actions">
            <button className="action-btn-primary resident" onClick={() => router.push('/members')}>
              <User size={18} />
              <span>Kelola Warga</span>
            </button>
            <button className="action-btn-primary income" onClick={() => setShowIncomeModal(true)}>
              <Plus size={18} />
              <span>Tambah Pemasukan</span>
            </button>
            <button className="action-btn-primary expense" onClick={() => setShowExpenseModal(true)}>
              <TrendingDown size={18} />
              <span>Tambah Pengeluaran</span>
            </button>
            <button className="icon-btn">
              <Bell size={20} />
            </button>
            <button className="icon-btn">
              <Settings size={20} />
            </button>
          </div>
        </header >

        {/* Row 1: Total Transactions for 2026 */}
        < div className="section-title-row" >
          <h3>Total Transaksi Tahun 2026</h3>
        </div >
        <div className="metrics-row highlight-metrics">
          <div className="dash-card metric-card income">
            <div className="metric-icon"><ArrowUpRight size={24} /></div>
            <div className="metric-details">
              <p className="card-label">Total Pemasukan</p>
              <h2 className="metric-value">{formatCurrency(Number(stats?.overall?.total_income || 0))}</h2>
            </div>
          </div>
          <div className="dash-card metric-card expense">
            <div className="metric-icon"><ArrowDownRight size={24} /></div>
            <div className="metric-details">
              <p className="card-label">Total Pengeluaran</p>
              <h2 className="metric-value">{formatCurrency(Number(stats?.overall?.total_expense || 0))}</h2>
            </div>
          </div>
          <div className="dash-card metric-card balance">
            <div className="metric-icon"><Wallet size={24} /></div>
            <div className="metric-details">
              <p className="card-label">Total Saldo Kas</p>
              <h2 className="metric-value">{formatCurrency(Number(stats?.overall?.total_income || 0) - Number(stats?.overall?.total_expense || 0))}</h2>
            </div>
          </div>
        </div>

        {/* Row 2: Transactions for this Month */}
        <div className="section-title-row">
          <h3>Transaksi Bulan Ini</h3>
        </div>
        <div className="metrics-row secondary-metrics">
          <div className="dash-card metric-card net">
            <div className="metric-details">
              <p className="card-label">Pemasukan - Pengeluaran</p>
              <h3 className="metric-value">{formatCurrency(Number(stats?.monthly?.month_income || 0) - Number(stats?.monthly?.month_expense || 0))}</h3>
              <span className="metric-subtext">Laba/Rugi Bulan Ini</span>
            </div>
          </div>
          <div className="dash-card metric-card arrears">
            <div className="metric-details">
              <p className="card-label">Total Tunggakan</p>
              <h3 className="metric-value">{formatCurrency(Number(stats?.arrears?.total_arrears || 0))}</h3>
              <span className="metric-subtext warning">{stats?.arrears?.overdue_units || 0} Unit</span>
            </div>
          </div>
          <div className="dash-card metric-card largest-expense">
            <div className="metric-details">
              <p className="card-label">Pengeluaran Terbesar</p>
              <h3 className="metric-value">{formatCurrency(Number(stats?.monthly?.max_expense_amount || 0))}</h3>
              <span className="metric-subtext">{stats?.monthly?.max_expense_title || 'Belum ada pengeluaran'}</span>
            </div>
          </div>
        </div>

        {/* Main Grid Layout */}
        <div className="dashboard-grid">
          {/* Left Column - Main Chart (2/3) */}
          <div className="left-column">
            {/* Cashflow Chart */}
            <div className="dash-card cashflow-card">
              <div className="card-header-row">
                <div className="card-title-with-icon">
                  <BarChart3 size={20} className="cashflow-icon" />
                  <p className="card-title">Arus Kas</p>
                </div>
                <div className="cashflow-controls">
                  <button
                    onClick={() => router.push('/cashflow')}
                    className="text-link"
                    style={{ marginRight: '1rem' }}
                  >
                    Detail Laporan
                  </button>
                  <div className="chart-legend-row">
                    <div className="legend-item">
                      <span className="legend-dot income-primary"></span>
                      <span>Pemasukan</span>
                    </div>
                    <div className="legend-item">
                      <span className="legend-dot expenses-secondary"></span>
                      <span>Pengeluaran</span>
                    </div>
                  </div>
                  <select className="period-dropdown-sm" defaultValue="monthly">
                    <option value="daily">Harian</option>
                    <option value="weekly">Mingguan</option>
                    <option value="monthly">Bulanan</option>
                    <option value="quarterly">Kuartal</option>
                    <option value="yearly">Tahunan</option>
                  </select>
                </div>
              </div>

              <div className="cashflow-chart-container">
                <div className="month-bars">
                  {(() => {
                    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
                    // Process chart data from stats
                    const chartMap = months.reduce((acc: any, m, i) => {
                      acc[i + 1] = { month: m, income: 0, expense: 0, rawIncome: 0 };
                      return acc;
                    }, {});

                    stats?.chart?.forEach((item: any) => {
                      const m = parseInt(item.month_num);
                      if (chartMap[m]) {
                        if (item.type === 'income') {
                          chartMap[m].rawIncome = Number(item.amount);
                        } else {
                          chartMap[m].rawExpense = Number(item.amount);
                        }
                      }
                    });

                    // Normalize to max value for height %
                    const maxVal = Math.max(...Object.values(chartMap).map((d: any) => Math.max(d.rawIncome || 0, d.rawExpense || 0)), 1000000);

                    return Object.values(chartMap).map((data: any) => (
                      <div
                        key={data.month}
                        className="month-column"
                        onMouseEnter={() => setHoveredMonth(data.month)}
                        onMouseLeave={() => setHoveredMonth(null)}
                      >
                        <div className="bar-group-stacked">
                          <div
                            className={`bar income-bar ${hoveredMonth === data.month ? 'highlight' : ''}`}
                            style={{ height: `${((data.rawIncome || 0) / maxVal) * 100}%` }}
                          >
                            {hoveredMonth === data.month && (
                              <div className="chart-tooltip">
                                {formatCurrency(data.rawIncome || 0)}
                              </div>
                            )}
                            {hoveredMonth === data.month && <div className="bar-stripe"></div>}
                          </div>
                          <div className="bar expense-bar" style={{ height: `${((data.rawExpense || 0) / maxVal) * 100}%` }}></div>
                        </div>
                        <span className="month-label">{data.month}</span>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (1/3) */}
          <div className="right-column">
            <div className="dash-card expenditure-list-card flex-1">
              <div className="card-header-row">
                <PieChart size={18} className="text-amber-500" />
                <p className="card-title">Rincian Pengeluaran</p>
              </div>
              <div className="expense-items">
                {stats?.breakdown && stats.breakdown.length > 0 ? (
                  stats.breakdown.map((item: any, idx: number) => (
                    <div key={idx} className="expense-item-row">
                      <span className="font-medium">{idx + 1}. {item.cat_name}</span>
                      <span className="amount">
                        {formatCurrency(Number(item.total))}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="empty-state-text">
                    Belum ada rincian
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main >

      {/* Income Modal */}
      {
        showIncomeModal && (
          <div className="modal-overlay" onClick={() => setShowIncomeModal(false)}>
            <div className="modal-container" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <div className="title-group">
                  <TrendingUp size={20} className="text-green-500" />
                  <h3 className="card-title">Catat Pemasukan</h3>
                </div>
                <button className="modal-close" onClick={() => setShowIncomeModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-content">
                <form className="income-form" onSubmit={handleIncomeSubmit}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Nama Warga / Pemasukan</label>
                      <select
                        name="resident_id"
                        value={incomeForm.resident_id}
                        onChange={(e) => {
                          const selectedId = e.target.value;
                          const selectedResident = residents.find(r => String(r.id) === String(selectedId));

                          setIncomeForm(prev => {
                            // Only auto-fill amount if it's an IPL/Arrears category and a resident is selected
                            const isIPL = prev.category.includes('IPL') || prev.category.includes('Arrears');
                            const newAmount = isIPL && selectedResident && selectedResident.monthly_dues
                              ? String(selectedResident.monthly_dues)
                              : prev.amount;

                            return {
                              ...prev,
                              resident_id: selectedId,
                              name: selectedResident ? selectedResident.name : (selectedId === 'manual' ? prev.name : ''),
                              amount: newAmount
                            };
                          });
                        }}
                      >
                        <option value="">-- Pilih Warga --</option>
                        {residents.map((resident: any) => (
                          <option key={resident.id} value={resident.id}>
                            {resident.name} - Kav {resident.unit_number} (Rp {Number(resident.monthly_dues || 0).toLocaleString('id-ID')})
                          </option>
                        ))}
                        <option value="manual">-- Input Manual / Lainnya --</option>
                      </select>

                      {(incomeForm.resident_id === 'manual' || !incomeForm.resident_id) && (
                        <input
                          className="mt-3"
                          type="text"
                          name="name"
                          placeholder="Keterangan Pemasukan / Nama Manual"
                          value={incomeForm.name}
                          onChange={handleIncomeChange}
                        />
                      )}

                      {incomeForm.resident_id && incomeForm.resident_id !== 'manual' && (() => {
                        const selectedRes = residents.find(r => String(r.id) === String(incomeForm.resident_id));
                        if (selectedRes && Number(selectedRes.total_arrears) > 0) {
                          return (
                            <div className="arrears-info">
                              <AlertCircle size={16} />
                              <span>
                                Tunggakan: {formatCurrency(selectedRes.total_arrears || 0)} ({selectedRes.months_overdue} bulan)
                              </span>
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    <div className="form-group">
                      <label>Kategori Pemasukan</label>
                      <select
                        name="category"
                        value={incomeForm.category}
                        onChange={handleIncomeChange}
                      >
                        {categories.filter(c => c.type === 'income').map(cat => (
                          <option key={cat.id} value={cat.cat_name}>{cat.cat_name}</option>
                        ))}
                        {!categories.some(c => c.type === 'income') && (
                          /* Fallback if no categories found/loaded yet */
                          <>
                            <option value="Regular Income (IPL)">Regular Income (IPL)</option>
                            <option value="Donasi">Donasi</option>
                          </>
                        )}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Jumlah (Rp)</label>
                      <input
                        type="number"
                        name="amount"
                        placeholder="0"
                        value={incomeForm.amount}
                        onChange={handleIncomeChange}
                      />
                      {incomeForm.category.includes('IPL') && (
                        <div className="preset-group">
                          {[20000, 155000, 180000].map(amount => (
                            <button
                              key={amount}
                              type="button"
                              onClick={() => handleAddIncomePreset(amount)}
                            >
                              +{amount.toLocaleString('id-ID')}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="form-group">
                      <label>Tanggal</label>
                      <input
                        type="date"
                        name="date"
                        value={incomeForm.date}
                        onChange={handleIncomeChange}
                      />
                    </div>
                    <div className="form-group full-width">
                      <label>Deskripsi</label>
                      <textarea
                        name="description"
                        placeholder="Detail tentang pemasukan ini..."
                        value={incomeForm.description}
                        onChange={handleIncomeChange}
                      ></textarea>
                    </div>
                  </div>
                  <button type="submit" className="submit-btn income-btn">
                    <Plus size={18} />
                    Catat Pemasukan
                  </button>
                </form>
              </div>
            </div>
          </div>
        )
      }

      {/* Expenditure Modal */}
      {
        showExpenseModal && (
          <div className="modal-overlay" onClick={() => setShowExpenseModal(false)}>
            <div className="modal-container" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <div className="title-group">
                  <TrendingDown size={20} className="text-red-500" />
                  <h3 className="card-title">Catat Pengeluaran</h3>
                </div>
                <button className="modal-close" onClick={() => setShowExpenseModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-content">
                <form className="expenditure-form" onSubmit={handleExpenseSubmit}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Nama Pengeluaran</label>
                      <input
                        type="text"
                        name="name"
                        placeholder="misal: Perbaikan Atap"
                        value={expenseForm.name}
                        onChange={handleExpenseChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>Kategori</label>
                      <select
                        name="category"
                        value={expenseForm.category}
                        onChange={handleExpenseChange}
                      >
                        {categories.filter(c => c.type === 'expenditure').map(cat => (
                          <option key={cat.id} value={cat.cat_name}>{cat.cat_name}</option>
                        ))}
                        {!categories.some(c => c.type === 'expenditure') && (
                          <option value="Mandatory Expense">Pengeluaran Wajib</option>
                        )}
                      </select>
                    </div>
                    {/* Jenis selection removed to use dynamic categories from DB */}
                    <div className="form-group">
                      <label>Jumlah (Rp)</label>
                      <input
                        type="number"
                        name="amount"
                        placeholder="0"
                        value={expenseForm.amount}
                        onChange={handleExpenseChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>Tanggal</label>
                      <input
                        type="date"
                        name="date"
                        value={expenseForm.date}
                        onChange={handleExpenseChange}
                      />
                    </div>
                    <div className="form-group full-width">
                      <label>Deskripsi</label>
                      <textarea
                        name="description"
                        placeholder="Detail tentang pengeluaran ini..."
                        value={expenseForm.description}
                        onChange={handleExpenseChange}
                      ></textarea>
                    </div>
                  </div>
                  <button type="submit" className="submit-btn highlight">
                    <Plus size={18} />
                    Catat Pengeluaran
                  </button>
                </form>
              </div>
            </div>
          </div>
        )
      }



      {/* Custom Alert Modal */}
      {
        alertState.isOpen && (
          <div className="modal-overlay high-z">
            <div className="modal-container narrow alert-modal-content">
              {alertState.type === 'success' ? (
                <CheckCircle size={48} className="text-green-500" />
              ) : (
                <AlertCircle size={48} className="text-red-500" />
              )}
              <h3 className="alert-title">
                {alertState.type === 'success' ? 'Berhasil' : 'Gagal'}
              </h3>
              <p className="alert-message">{alertState.message}</p>
              <button
                onClick={closeAlert}
                className={`submit-btn ${alertState.type === 'success' ? 'income-btn' : 'highlight'} mt-4`}
              >
                OK
              </button>
            </div>
          </div>
        )
      }

      {/* Resident Modal Removed */}
    </div >
  );
}



