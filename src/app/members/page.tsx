"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import { Resident } from "../../types";
import "../dashboard/dashboard.scss";
import "./members.scss";
import {
    Users,
    Search,
    User,
    Plus,
    X,
    Edit,
    Trash2,
    Calendar,
    Bell,
    ArrowLeft,
    Moon,
    CheckCircle,
    AlertCircle
} from "lucide-react";

export default function MembersPage() {
    const router = useRouter();
    const [residents, setResidents] = useState<Resident[]>([]);
    const [showResidentModal, setShowResidentModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State for Resident
    const [residentForm, setResidentForm] = useState({
        id: '',
        name: '',
        unit_number: '',
        email: '',
        monthly_dues: 150000,
        join_date: new Date().toISOString().split('T')[0]
    });

    // Toast State
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Fetch residents on component mount
    useEffect(() => {
        fetchResidents();
    }, []);

    const fetchResidents = async () => {
        try {
            const response = await fetch('/api/members');
            if (response.ok) {
                const data = await response.json();
                setResidents(data.data || []);
            }
        } catch (error) {
            console.error('Failed to fetch residents:', error);
        }
    };

    const handleResidentChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setResidentForm(prev => ({ ...prev, [name]: value }));
    };

    const handleAddPreset = (amount: number) => {
        setResidentForm(prev => ({
            ...prev,
            monthly_dues: (Number(prev.monthly_dues) || 0) + amount
        }));
    };

    const handleEditResident = (resident: any) => {
        setResidentForm({
            id: resident.id,
            name: resident.name,
            unit_number: resident.unit_number,
            email: resident.email || '',
            monthly_dues: resident.monthly_dues,
            join_date: resident.join_date ? new Date(resident.join_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
        });
        setIsEditing(true);
        setShowResidentModal(true);
    };

    const handleDeleteResident = async (id: string) => {
        // eslint-disable-next-line no-restricted-globals
        if (!confirm('Apakah Anda yakin ingin menghapus warga ini?')) return;

        try {
            const response = await fetch(`/api/members?id=${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                showToast('Warga berhasil dihapus (non-aktif)!', 'success');
                fetchResidents();
            } else {
                const error = await response.json();
                showToast(`Error: ${error.error || 'Gagal menghapus warga'}`, 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Terjadi kesalahan saat menghapus warga.', 'error');
        }
    };

    const handleResidentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const url = isEditing ? `/api/members` : '/api/members';
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(residentForm),
            });

            if (response.ok) {
                showToast(isEditing ? 'Data warga berhasil diperbarui!' : 'Warga berhasil ditambahkan!', 'success');
                setShowResidentModal(false);
                fetchResidents(); // Refresh list
                // Reset form
                setResidentForm({
                    id: '',
                    name: '',
                    unit_number: '',
                    email: '',
                    monthly_dues: 150000,
                    join_date: new Date().toISOString().split('T')[0]
                });
                setIsEditing(false);
            } else {
                const error = await response.json();
                showToast(`Error: ${error.error || 'Gagal menambahkan warga'}`, 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Terjadi kesalahan. Silakan coba lagi.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="dashboard-container">
            {/* Sidebar - Copied from Dashboard for consistency */}
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className="dash-main">
                {/* Top Header */}
                <header className="dash-header">
                    <div className="search-container">
                        <Search className="search-icon" size={18} />
                        <input
                            type="text"
                            placeholder="Cari warga..."
                            className="search-input"
                            onChange={(e) => {
                                // Implement search here if needed
                            }}
                        />
                    </div>

                    <div className="header-actions">
                        <Moon className="w-5 h-5 cursor-pointer text-slate-400" size={20} color="#94a3b8" />
                        <Bell className="w-5 h-5 cursor-pointer text-slate-400" size={20} color="#94a3b8" />
                    </div>
                </header>

                <div className="header-title-row">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="back-button"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h1>Kelola Warga</h1>
                            <p className="subtitle">Kelola data warga dan status pembayaran</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="date-display">
                            <Calendar size={16} />
                            {new Date().toLocaleDateString('id-ID', {
                                weekday: 'long',
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                            })}
                        </div>
                        <button className="add-button" onClick={() => {
                            setResidentForm({
                                id: '',
                                name: '',
                                unit_number: '',
                                email: '',
                                monthly_dues: 150000,
                                join_date: new Date().toISOString().split('T')[0]
                            });
                            setIsEditing(false);
                            setShowResidentModal(true);
                        }}>
                            <Plus size={18} />
                            <span>Tambah Warga</span>
                        </button>
                    </div>
                </div>

                {/* Residents List */}
                <div className="list-card">
                    <div className="table-responsive">
                        <table>
                            <thead>
                                <tr>
                                    <th>Nama</th>
                                    <th>Kavling</th>
                                    <th>Email</th>
                                    <th>Iuran</th>
                                    <th>Status</th>
                                    <th className="text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {residents.length > 0 ? (
                                    residents.map((resident: any) => (
                                        <tr key={resident.id}>
                                            <td className="font-semibold">{resident.name}</td>
                                            <td>
                                                <span style={{
                                                    background: '#f1f5f9',
                                                    padding: '0.25rem 0.6rem',
                                                    borderRadius: '0.5rem',
                                                    fontSize: '0.8rem',
                                                    fontWeight: 600,
                                                    color: '#475569'
                                                }}>
                                                    {resident.unit_number}
                                                </span>
                                            </td>
                                            <td style={{ color: '#64748b' }}>{resident.email || '-'}</td>
                                            <td style={{ fontWeight: 600, color: '#0f172a' }}>Rp {(resident.monthly_dues || 0).toLocaleString('id-ID')}</td>
                                            <td>
                                                <span className={`status-badge ${resident.status === 'active' ? 'active' : 'inactive'}`}>
                                                    {resident.status === 'active' ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                    <button
                                                        onClick={() => handleEditResident(resident)}
                                                        className="icon-btn-sm edit"
                                                        title="Edit"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteResident(resident.id)}
                                                        className="icon-btn-sm delete"
                                                        title="Hapus"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                                <Users size={48} style={{ opacity: 0.2 }} />
                                                <p>Belum ada data warga.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {/* Resident Modal */}
            {showResidentModal && (
                <div className="modal-overlay" onClick={() => setShowResidentModal(false)}>
                    <div className="modal-container" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="title-group">
                                <User size={20} className="text-blue-500" />
                                <h3 className="card-title">{isEditing ? 'Edit Data Warga' : 'Tambah Warga Baru'}</h3>
                            </div>
                            <button className="modal-close" onClick={() => setShowResidentModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-content">
                            <form className="resident-form" onSubmit={handleResidentSubmit}>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>Nama Lengkap</label>
                                        <input
                                            type="text"
                                            name="name"
                                            placeholder="misal: Budi Santoso"
                                            required
                                            value={residentForm.name}
                                            onChange={handleResidentChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Nomor Kavling</label>
                                        <input
                                            type="text"
                                            name="unit_number"
                                            placeholder="misal: 12"
                                            required
                                            value={residentForm.unit_number}
                                            onChange={handleResidentChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Alamat Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            placeholder="misal: budi@contoh.com"
                                            value={residentForm.email}
                                            onChange={handleResidentChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Iuran Bulanan (Rp)</label>
                                        <input
                                            type="number"
                                            name="monthly_dues"
                                            placeholder="150000"
                                            required
                                            value={residentForm.monthly_dues}
                                            onChange={handleResidentChange}
                                        />
                                        <div className="preset-group">
                                            {[20000, 155000, 180000].map(amount => (
                                                <button
                                                    key={amount}
                                                    type="button"
                                                    onClick={() => handleAddPreset(amount)}
                                                >
                                                    +{amount.toLocaleString('id-ID')}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Tanggal Bergabung</label>
                                        <input
                                            type="date"
                                            name="join_date"
                                            required
                                            value={residentForm.join_date}
                                            onChange={handleResidentChange}
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="submit-btn" disabled={isSubmitting}>
                                    {isSubmitting ? 'Menyimpan...' : <>{isEditing ? <Edit size={18} /> : <Plus size={18} />} {isEditing ? 'Simpan Perubahan' : 'Simpan Data Warga'}</>}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
            {/* Toast Notification */}
            {toast && (
                <div className="toast-container">
                    <div className={`toast ${toast.type}`}>
                        <div className="toast-icon">
                            {toast.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                        </div>
                        <div className="toast-message">{toast.message}</div>
                        <button className="toast-close" onClick={() => setToast(null)}>
                            <X size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
