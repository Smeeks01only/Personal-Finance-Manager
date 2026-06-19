import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { PieChart, List, DollarSign, Target, LogOut } from 'lucide-react';
import './Layout.css';

const Layout = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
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
                    <button onClick={handleLogout} className="btn-logout"><LogOut size={20}/> <span className="logout-text">Logout</span></button>
                </div>
            </aside>
            <main className="main-content">
                <header className="topbar">
                    <h3>Welcome back!</h3>
                    <button onClick={handleLogout} className="btn-logout mobile-logout" title="Logout"><LogOut size={20}/></button>
                </header>
                <div className="page-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
