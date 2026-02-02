"use client";

import React, { useState } from "react";
import "./dashboard.css";
import {
    LayoutDashboard,
    Calendar,
    BarChart3,
    Settings,
    Search,
    Moon,
    LogOut,
    Bell,
    MoreVertical,
    User,
    Plus,
    ChevronDown
} from "lucide-react";

export default function Dashboard() {
    return (
        <div className="dashboard-container">
            {/* Sidebar */}
            <aside className="dash-sidebar">
                <div className="sidebar-logo">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                        <LayoutDashboard className="text-white w-6 h-6" />
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-item active"><LayoutDashboard /></div>
                    <div className="nav-item"><Calendar /></div>
                    <div className="nav-item"><BarChart3 /></div>
                    <div className="nav-item"><Settings /></div>
                </nav>

                <div className="sidebar-footer">
                    <div className="avatar">
                        <User className="w-full h-full p-2 text-white bg-white/20" />
                    </div>
                    <div className="nav-item"><Plus /></div>
                    <div className="nav-item"><LogOut /></div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="dash-main">
                <header className="dash-header">
                    <div className="search-container">
                        <Search className="search-icon w-5 h-5" />
                        <input type="text" placeholder="Cari warga, blok..." className="search-input" />
                    </div>

                    <div className="flex items-center gap-6">
                        <Moon className="w-5 h-5 cursor-pointer text-slate-400" />
                        <Bell className="w-5 h-5 cursor-pointer text-slate-400" />
                    </div>
                </header>

                <div className="header-title-row">
                    <div>
                        <h1>Dasbor</h1>
                    </div>
                    <div className="date-display">
                        <Calendar className="w-4 h-4" />
                        Senin, 02.02.2026
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <div className="dash-card main-balance-card">
                        <p className="stat-label">Saldo Akhir</p>
                        <div className="stat-value big-value">Rp 142.500.000</div>
                        <div className="flex items-center gap-2 mt-4">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                                <Plus className="text-emerald-600 w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-400 font-bold">VS BULAN LALU</p>
                                <p className="text-xs font-bold text-emerald-600">+12% (Rp 15.2M)</p>
                            </div>
                        </div>
                    </div>

                    <div className="mini-stats-col">
                        <div className="dash-card mini-stat-card income">
                            <p className="stat-label">Pemasukan</p>
                            <div className="stat-value-row">
                                <span className="stat-value sm">Rp 45.2M</span>
                                <span className="stat-trend trend-up">^ 8%</span>
                            </div>
                        </div>
                        <div className="dash-card mini-stat-card expense">
                            <p className="stat-label">Pengeluaran</p>
                            <div className="stat-value-row">
                                <span className="stat-value sm">Rp 12.8M</span>
                                <span className="stat-trend trend-down">v 2%</span>
                            </div>
                        </div>
                        <div className="dash-card mini-stat-card difference">
                            <p className="stat-label">Selisih</p>
                            <div className="stat-value-row">
                                <span className="stat-value sm">Rp 32.4M</span>
                                <span className="stat-trend trend-up">Bersih</span>
                            </div>
                        </div>
                    </div>

                    <div className="dash-card analytics-card">
                        <div className="analytics-header">
                            <div>
                                <h3 className="font-bold">Koleksi & Keuangan</h3>
                                <p className="text-[10px] text-slate-400">Pemasukan vs Pengeluaran Bulanan</p>
                            </div>
                            <ModernDateFilter />
                        </div>
                        <div className="chart-placeholder flex flex-col justify-end gap-2">
                            <div className="flex items-end gap-3 h-[100px] mb-2">
                                {/* Simple Bar Chart for Income/Expense */}
                                {[40, 60, 45, 75, 55].map((h, i) => (
                                    <div key={i} className="flex-grow flex items-end gap-1 group">
                                        <div className="w-full bg-emerald-400 rounded-t-sm" style={{ height: `${h}%` }}></div>
                                        <div className="w-full bg-slate-200 rounded-t-sm" style={{ height: `${h * 0.4}%` }}></div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-slate-50">
                                <div className="flex gap-4">
                                    <div className="flex items-center gap-2 text-[10px] font-bold">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Masuk
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] font-bold">
                                        <span className="w-2 h-2 rounded-full bg-slate-200"></span> Keluar
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-slate-400 font-bold">TINGKAT BAYAR IPL:</span>
                                    <span className="text-xs font-bold text-emerald-600">88%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Split Grid */}
                <div className="content-grid-bottom">
                    <section>
                        <div className="section-header">
                            <h2 className="section-title">Jadwal</h2>
                        </div>
                        <div className="list-container">
                            <EventItem
                                title="Pemeliharaan Taman"
                                time="08:30 - 10:50"
                                active={true}
                            />
                            <EventItem
                                title="Briefing Keamanan"
                                time="20:00 - 21:30"
                                active={false}
                            />
                        </div>
                    </section>

                    <section>
                        <div className="section-header">
                            <h2 className="section-title">Pembayaran Terbaru</h2>
                            <a href="#" className="action-link">Lihat semua &gt;</a>
                        </div>
                        <div className="list-container">
                            <PatientItem
                                time="10:00 am"
                                name="Blok B-12 (Bpk. Adi)"
                                diagnosis="Iuran: Jan 2026"
                            />
                            <PatientItem
                                time="11:15 am"
                                name="Blok A-05 (Ibu Lia)"
                                diagnosis="Keamanan: Feb 2026"
                                highlighted={true}
                            />
                            <PatientItem
                                time="12:30 am"
                                name="Blok C-01 (Bpk. Budi)"
                                diagnosis="Iuran: Jan 2026"
                            />
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}

function ModernDateFilter() {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedYear, setSelectedYear] = useState(2026);
    const [selectedMonth, setSelectedMonth] = useState("Feb");

    const years = [2025, 2026];
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="modern-filter-trigger"
            >
                <span>{selectedMonth} {selectedYear}</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
                    <div
                        className="modern-filter-dropdown z-20"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="filter-year-row">
                            {years.map(y => (
                                <button
                                    key={y}
                                    className={`filter-year-btn ${selectedYear === y ? 'active' : ''}`}
                                    onClick={() => setSelectedYear(y)}
                                >
                                    {y}
                                </button>
                            ))}
                        </div>
                        <div className="filter-month-grid">
                            {months.map(m => (
                                <button
                                    key={m}
                                    className={`filter-month-btn ${selectedMonth === m ? 'active' : ''}`}
                                    onClick={() => {
                                        setSelectedMonth(m);
                                        setIsOpen(false);
                                    }}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

function EventItem({ title, time, active }: { title: string, time: string, active: boolean }) {
    return (
        <div className="event-card">
            <div className="flex-grow">
                <h4 className="font-bold text-sm">{title}</h4>
                <p className="text-xs text-slate-400">{time}</p>
                <div className="flex -space-x-2 mt-2">
                    <div className="w-6 h-6 rounded-full bg-slate-200 border border-white"></div>
                    <div className="w-6 h-6 rounded-full bg-slate-300 border border-white"></div>
                    <div className="w-6 h-6 rounded-full bg-emerald-500 border border-white flex items-center justify-center text-[8px] text-white">+4</div>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                    <Settings size={14} className="text-slate-500" />
                </div>
                <div className={`w-10 h-6 rounded-full relative cursor-pointer ${active ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${active ? 'left-5' : 'left-1'}`}></div>
                </div>
            </div>
        </div>
    );
}

function PatientItem({ time, name, diagnosis, highlighted }: { time: string, name: string, diagnosis: string, highlighted?: boolean }) {
    return (
        <div className="schedule-item">
            <div className="time-label text-xs">{time}</div>
            <div className={`patient-info ${highlighted ? 'scale-105 border-2 border-emerald-500 shadow-lg' : ''}`}>
                <div className="avatar bg-emerald-100 flex items-center justify-center">
                    <User size={20} className="text-emerald-500" />
                </div>
                <div className="info-text">
                    <h4>{name}</h4>
                    <p>{diagnosis}</p>
                </div>
                <MoreVertical className="ml-auto text-slate-300 cursor-pointer" size={18} />
            </div>
        </div>
    );
}
