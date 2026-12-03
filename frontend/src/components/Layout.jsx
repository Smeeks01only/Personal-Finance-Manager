import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { PieChart, List, DollarSign, Target, LogOut, User, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import './Layout.css';

const Layout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const { isDark, toggleTheme } = useTheme();

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('username');
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path ? 'active' : '';

    const [displayName, setDisplayName] = useState('');

    useEffect(() => {
        const updateName = () => {
            const rawUsername = localStorage.getItem('username') || 'Boss';
            setDisplayName(rawUsername.charAt(0).toUpperCase() + rawUsername.slice(1));
        };
        updateName();
        window.addEventListener('storage', updateName);
        return () => window.removeEventListener('storage', updateName);
    }, []);

    return (
        <div className="layout">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2>Finance<span className="accent">Hub</span></h2>
                </div>
                <nav className="sidebar-nav">
                    <Link to="/dashboard" className={`nav-item ${isActive('/dashboard')}`}><PieChart size={20}/> Dashboard</Link>
                    <Link to="/transactions" className={`nav-item ${isActive('/transactions')}`}><List size={20}/> Transactions</Link>
                    <Link to="/budgets" className={`nav-item ${isActive('/budgets')}`}><DollarSign size={20}/> Budgets</Link>
                    <Link to="/goals" className={`nav-item ${isActive('/goals')}`}><Target size={20}/> Goals</Link>
                </nav>
            </aside>
            <main className="main-content">
                <header className="topbar">
                    <div className="topbar-left">
                        <h3>Welcome back, {displayName}! 👋</h3>
                    </div>
                    <div className="topbar-actions">
                        <button
                            onClick={toggleTheme}
                            className="topbar-icon-btn"
                            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                        >
                            {isDark ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                        <button onClick={() => navigate('/profile')} className="topbar-icon-btn" title="Profile">
                            <User size={20} />
                        </button>
                        <button onClick={handleLogoutClick} className="topbar-icon-btn text-danger" title="Logout">
                            <LogOut size={20} />
                        </button>
                    </div>
                </header>
                <div className="page-content">
                    <Outlet />
                </div>
            </main>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="modal-overlay" onClick={() => setShowLogoutModal(false)}>
                    <div className="modal-card" onClick={e => e.stopPropagation()}>
                        <div style={{ width: 56, height: 56, borderRadius: 'var(--radius-lg)', background: 'var(--danger-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                            <LogOut size={28} color="var(--danger)" />
                        </div>
                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem' }}>Confirm Logout</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.5', fontSize: '0.9rem' }}>
                            Are you sure you want to log out of your account?
                        </p>
                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                            <button className="btn btn-secondary" onClick={() => setShowLogoutModal(false)} style={{ flex: 1 }}>Cancel</button>
                            <button className="btn" onClick={confirmLogout} style={{ flex: 1, background: 'var(--danger)', color: 'white' }}>Log Out</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Layout;
