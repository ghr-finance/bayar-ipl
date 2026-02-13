'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
    LayoutDashboard,
    Users,
    TrendingUp,
    Wallet,
    PieChart,
    Settings,
    BookOpen,
    HelpCircle,
    ChevronDown
} from 'lucide-react';
import '../app/dashboard/dashboard.scss';

export default function Sidebar() {
    const router = useRouter();
    const pathname = usePathname();
    const [isTransactionsOpen, setIsTransactionsOpen] = useState(pathname.startsWith('/transactions'));

    // Auto-expand transactions menu if current path is under /transactions
    useEffect(() => {
        if (pathname.startsWith('/transactions')) {
            setIsTransactionsOpen(true);
        }
    }, [pathname]);

    const isActive = (path: string) => {
        if (path === '/' && pathname === '/') return true;
        if (path !== '/' && pathname.startsWith(path)) return true;
        return false;
    };

    return (
        <aside className="dash-sidebar">
            <div className="sidebar-brand">
                <h2>ACRU</h2>
            </div>

            <nav className="sidebar-nav">
                <div
                    className={`nav-item ${isActive('/') ? 'active' : ''}`}
                    onClick={() => router.push('/')}
                >
                    <LayoutDashboard size={20} />
                    <span>Dashboard</span>
                </div>

                <div
                    className={`nav-item ${isActive('/members') ? 'active' : ''}`}
                    onClick={() => router.push('/members')}
                >
                    <Users size={20} />
                    <span>Residents</span>
                </div>

                <div
                    className={`nav-item has-submenu ${isActive('/transactions') ? 'active' : ''}`}
                    onClick={() => setIsTransactionsOpen(!isTransactionsOpen)}
                >
                    <TrendingUp size={20} />
                    <span>Transactions</span>
                    <ChevronDown
                        size={14}
                        className={`submenu-icon ${isTransactionsOpen ? 'rotated' : ''}`}
                    />
                </div>

                {isTransactionsOpen && (
                    <div className="nav-submenu">
                        <div
                            className={`nav-subitem ${pathname === '/transactions/history' ? 'active' : ''}`}
                            onClick={() => router.push('/transactions/history')}
                        >
                            History
                        </div>
                        <div className="nav-subitem">Integration</div>
                        <div className="nav-subitem">Reports</div>
                    </div>
                )}

                <div
                    className={`nav-item ${isActive('/cashflow') ? 'active' : ''}`}
                    onClick={() => router.push('/cashflow')}
                >
                    <Wallet size={20} />
                    <span>Cash Flow</span>
                </div>

                <div
                    className={`nav-item ${isActive('/budget') ? 'active' : ''}`}
                >
                    <PieChart size={20} />
                    <span>Budget</span>
                </div>

                <div
                    className={`nav-item ${isActive('/categories') ? 'active' : ''}`}
                    onClick={() => router.push('/categories')}
                >
                    <Settings size={20} />
                    <span>Categories</span>
                </div>
            </nav>

            <div className="sidebar-footer">
                <div className="nav-item">
                    <BookOpen size={20} />
                    <span>Learning Center</span>
                </div>
                <div className="nav-item">
                    <HelpCircle size={20} />
                    <span>Support</span>
                </div>
                <div className="sidebar-collapse">
                    <ChevronDown size={16} />
                    <span>Hide Sidebar</span>
                </div>
            </div>
        </aside>
    );
}
