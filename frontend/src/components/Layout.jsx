import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { PieChart, List, DollarSign, Target, LogOut, Sun, Moon } from 'lucide-react';
import './Layout.css';

const Layout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path ? 'active' : '';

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
                <div className="sidebar-footer">
                    <button onClick={handleLogoutClick} className="btn-logout"><LogOut size={20}/> <span className="logout-text">Logout</span></button>
                </div>
            </aside>
            <main className="main-content">
                <header className="topbar">
                    <h3>Welcome back!</h3>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={toggleTheme} className="btn-logout" title="Toggle Theme" style={{ color: 'var(--text-secondary)' }}>
                            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                        </button>
                        <button onClick={handleLogoutClick} className="btn-logout mobile-logout" title="Logout"><LogOut size={20}/></button>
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
                        <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.25rem' }}>Confirm Logout</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                            Are you sure you want to log out of your account?
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button className="btn btn-secondary" onClick={() => setShowLogoutModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={confirmLogout} style={{ background: 'var(--danger)', boxShadow: 'none' }}>Log Out</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Layout;
