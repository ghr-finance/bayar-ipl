"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import { Category } from "../../types";
import "./categories.scss";
import {
    Calendar,
    Search,
    Plus,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    CheckCircle2,
    AlertCircle,
    X,
    Edit3,
    Trash2,
    Moon,
    Bell,
    Tag
} from "lucide-react";
import { useRouter } from "next/navigation";


export default function CategoriesPage() {
    const router = useRouter();
    const [catName, setCatName] = useState("");
    const [type, setType] = useState<'income' | 'expenditure'>('income');
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState<{
        show: boolean;
        message: string;
        type: 'success' | 'error';
    }>({ show: false, message: '', type: 'success' });

    // New UI states
    const [activeTab, setActiveTab] = useState<'income' | 'expenditure'>('income');
    const [showModal, setShowModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [editingId, setEditingId] = useState<number | null>(null);

    // Fetch categories on mount
    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await fetch('/api/categories');
            const data = await response.json();
            if (data.categories) {
                setCategories(data.categories);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!catName.trim()) {
            showNotification('Nama kategori harus diisi', 'error');
            return;
        }

        setLoading(true);

        try {
            const method = editingId ? 'PUT' : 'POST';
            const body = editingId
                ? { id: editingId, catName, type }
                : { catName, type };

            const response = await fetch('/api/categories', {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (response.ok) {
                showNotification(
                    editingId ? 'Kategori berhasil diperbarui!' : 'Kategori berhasil ditambahkan!',
                    'success'
                );
                handleCloseModal();
                fetchCategories(); // Refresh the list
            } else {
                showNotification(data.error || 'Gagal menyimpan kategori', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showNotification('Terjadi kesalahan saat menyimpan kategori', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (category: Category) => {
        setEditingId(category.id);
        setCatName(category.cat_name);
        setType(category.type);
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Apakah Anda yakin ingin menghapus kategori ini?')) return;

        try {
            const response = await fetch(`/api/categories?id=${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                showNotification('Kategori berhasil dihapus', 'success');
                fetchCategories();
            } else {
                const data = await response.json();
                showNotification(data.error || 'Gagal menghapus kategori', 'error');
            }
        } catch (error) {
            console.error('Error deleting category:', error);
            showNotification('Terjadi kesalahan sistem', 'error');
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingId(null);
        setCatName("");
        setType('income');
    };

    const showNotification = (message: string, type: 'success' | 'error') => {
        setNotification({ show: true, message, type });
        setTimeout(() => {
            setNotification({ show: false, message: '', type: 'success' });
        }, 3000);
    };

    // Helper to get professional descriptions
    const getCategoryDescription = (name: string, type: 'income' | 'expenditure') => {
        const lower = name.toLowerCase();

        // Specific Income Descriptions
        if (type === 'income') {
            if (lower.includes('ipl')) return "Penerimaan iuran pemeliharaan lingkungan rutin dari warga.";
            if (lower.includes('donasi') || lower.includes('donation')) return "Dana sukarela dari warga atau pihak luar untuk operasional lingkungan.";
            if (lower.includes('piutang') || lower.includes('arrears')) return "Penerimaan cicilan atau pelunasan dari tunggakan iuran masa lalu.";
            if (lower.includes('kegiatan') || lower.includes('activity')) return "Dana khusus yang dikumpulkan untuk penyelenggaraan acara lingkungan.";
            return "Kelola sumber pemasukan rutin dan pendapatan tambahan secara terorganisir.";
        }

        // Specific Expenditure Descriptions
        if (type === 'expenditure') {
            if (lower.includes('listrik') || lower.includes('electricity')) return "Biaya pemakaian listrik fasilitas umum dan sarana penerangan jalan.";
            if (lower.includes('gaji') || lower.includes('salary')) return "Alokasi dana untuk upah petugas keamanan, kebersihan, dan staf.";
            if (lower.includes('perbaikan') || lower.includes('repair')) return "Biaya pemeliharaan infrastruktur, jalan, dan fasilitas bersama.";
            if (lower.includes('sampah') || lower.includes('trash')) return "Iuran pengelolaan limbah dan koordinasi dengan dinas kebersihan.";
            return "Pantau pos pengeluaran operasional dengan detail untuk menjaga anggaran.";
        }

        return "Atur kategori transaksi Anda untuk laporan keuangan yang lebih transparan.";
    };

    return (
        <div className="dashboard-container">
            {/* Sidebar */}
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className="dash-main">
                <header className="dash-header">
                    <div className="search-container">
                        <Search className="search-icon w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Cari kategori..."
                            className="search-input"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-6">
                        <Moon className="w-5 h-5 cursor-pointer text-slate-400" />
                        <Bell className="w-5 h-5 cursor-pointer text-slate-400" />
                    </div>
                </header>

                <div className="header-title-row">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="back-button"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1>Kelola Kategori</h1>
                            <p className="subtitle">Tambah kategori pemasukan atau pengeluaran</p>
                        </div>
                    </div>
                    <div className="date-display">
                        <Calendar className="w-4 h-4" />
                        {new Date().toLocaleDateString('id-ID', {
                            weekday: 'long',
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric'
                        })}
                    </div>
                </div>

                {/* Notification */}
                {notification.show && (
                    <div className={`notification ${notification.type}`}>
                        {notification.type === 'success' ? (
                            <CheckCircle2 className="w-5 h-5" />
                        ) : (
                            <AlertCircle className="w-5 h-5" />
                        )}
                        <span>{notification.message}</span>
                    </div>
                )}

                {/* Filter Tabs and Add Button */}
                <div className="filter-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'income' ? 'active income' : ''}`}
                        onClick={() => setActiveTab('income')}
                    >
                        <TrendingUp size={20} />
                        Pemasukan
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'expenditure' ? 'active expenditure' : ''}`}
                        onClick={() => setActiveTab('expenditure')}
                    >
                        <TrendingDown size={20} />
                        Pengeluaran
                    </button>

                    <button className="add-category-btn" onClick={() => setShowModal(true)}>
                        <Plus size={20} />
                        Tambah Kategori
                    </button>
                </div>

                {/* Categories Card Grid */}
                <div className="categories-grid">
                    {(() => {
                        const filtered = categories.filter(c =>
                            c.type === activeTab &&
                            c.cat_name.toLowerCase().includes(searchQuery.toLowerCase())
                        );

                        if (filtered.length === 0) {
                            return (
                                <div className="empty-state-full">
                                    <Tag size={48} className="empty-icon" />
                                    <p>{searchQuery ? 'Tidak ada kategori yang cocok dengan pencarian.' : 'Belum ada kategori untuk filter ini.'}</p>
                                </div>
                            );
                        }

                        return filtered.map((category) => (
                            <div key={category.id} className={`category-card ${category.type}`}>
                                <h4 className="card-title">{category.cat_name}</h4>
                                <p className="card-desc">
                                    {getCategoryDescription(category.cat_name, category.type)}
                                </p>
                                <div className="card-actions">
                                    <button className="edit-btn" onClick={() => handleEdit(category)}>
                                        <Edit3 size={16} />
                                        Edit
                                    </button>
                                    <button
                                        className="edit-btn delete-btn"
                                        onClick={() => handleDelete(category.id)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ));
                    })()}
                </div>

                {/* Add Category Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal-container" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <div className="title-group" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div className="icon-wrapper" style={{ width: '2.5rem', height: '2.5rem', borderRadius: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#10b981', color: 'white' }}>
                                        <Tag size={18} />
                                    </div>
                                    <div>
                                        <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>
                                            {editingId ? 'Edit Kategori' : 'Tambah Kategori'}
                                        </h2>
                                        <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Lengkapi form di bawah ini</p>
                                    </div>
                                </div>
                                <button className="modal-close" onClick={handleCloseModal}>
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="category-form">
                                <div className="form-group">
                                    <label htmlFor="catName">Nama Kategori</label>
                                    <input
                                        type="text"
                                        id="catName"
                                        value={catName}
                                        onChange={(e) => setCatName(e.target.value)}
                                        placeholder="Contoh: Gaji, Listrik, Transportasi..."
                                        className="form-input"
                                        required
                                        autoFocus
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Jenis Kategori</label>
                                    <div className="type-selector">
                                        <button
                                            type="button"
                                            className={`type-button income ${type === 'income' ? 'active' : ''}`}
                                            onClick={() => setType('income')}
                                        >
                                            <TrendingUp size={20} />
                                            <span>Pemasukan</span>
                                        </button>
                                        <button
                                            type="button"
                                            className={`type-button expenditure ${type === 'expenditure' ? 'active' : ''}`}
                                            onClick={() => setType('expenditure')}
                                        >
                                            <TrendingDown size={20} />
                                            <span>Pengeluaran</span>
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="submit-button"
                                    disabled={loading}
                                    style={{ width: '100%', marginTop: '1rem' }}
                                >
                                    {loading ? (
                                        <>
                                            <div className="spinner"></div>
                                            <span>Menyimpan...</span>
                                        </>
                                    ) : (
                                        <>
                                            {editingId ? <Edit3 size={20} /> : <Plus size={20} />}
                                            <span>{editingId ? 'Simpan Perubahan' : 'Simpan Kategori'}</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
