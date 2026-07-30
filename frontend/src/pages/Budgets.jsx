import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Trash2, Lightbulb, Home, Utensils, Car, Film, Zap, ShoppingBag, HeartPulse, GraduationCap, DollarSign, Wallet } from 'lucide-react';

const Budgets = () => {
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [activeTab, setActiveTab] = useState('active');
    
    const [formData, setFormData] = useState({
        category: '',
        amount: '',
        month: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`
    });
    const [catFormData, setCatFormData] = useState({
        name: '',
        color: '#3b82f6',
        is_expense: true
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [budRes, catRes] = await Promise.all([
                api.get('finance/budgets/'),
                api.get('finance/categories/')
            ]);
            setBudgets(budRes.data);
            setCategories(catRes.data.filter(c => c.is_expense));
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this budget?')) return;
        try {
            await api.delete(`finance/budgets/${id}/`);
            setBudgets(budgets.filter(b => b.id !== id));
        } catch (error) {
            console.error('Error deleting:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('finance/budgets/', formData);
            setBudgets([...budgets, res.data]);
            setShowForm(false);
            setFormData({ ...formData, amount: '' });
        } catch (error) {
            console.error('Error saving budget:', error);
        }
    };

    const handleCategorySubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('finance/categories/', catFormData);
            setCategories([...categories, res.data]);
            setFormData({ ...formData, category: res.data.id });
            setShowCategoryForm(false);
            setCatFormData({ name: '', color: '#3b82f6', is_expense: true });
        } catch (error) {
            console.error('Error saving category:', error);
        }
    };

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            Loading budgets...
        </div>
    );

    // Calculate totals
    const totalBudget = budgets.reduce((sum, b) => sum + parseFloat(b.amount), 0);
    const totalSpent = budgets.reduce((sum, b) => sum + parseFloat(b.spent || 0), 0);
    const remaining = totalBudget - totalSpent;

    // Category icons (using lucide-react instead of emojis)
    const categoryIcons = {
        'Housing': <Home size={20} />, 
        'Food': <Utensils size={20} />, 
        'Transport': <Car size={20} />, 
        'Entertainment': <Film size={20} />,
        'Utilities': <Zap size={20} />, 
        'Shopping': <ShoppingBag size={20} />, 
        'Health': <HeartPulse size={20} />, 
        'Education': <GraduationCap size={20} />
    };

    return (
        <div>
            {/* Page Header */}
            <div className="page-header">
                <div className="page-header-text">
                    <h1>Budgets</h1>
                    <p>Track your spending and stay within your budgets.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    <Plus size={18} /> Add Budget
                </button>
            </div>

            {/* Add Budget Form */}
            {showForm && (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <form onSubmit={handleSubmit} className="responsive-flex" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                        <div className="input-group" style={{ flexGrow: 1, marginBottom: 0 }}>
                            <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                Category
                                <span style={{ color: 'var(--accent-primary)', cursor: 'pointer', fontSize: '0.75rem' }} onClick={() => setShowCategoryForm(!showCategoryForm)}>
                                    {showCategoryForm ? 'Cancel' : '+ New Category'}
                                </span>
                            </label>
                            {showCategoryForm ? (
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <input type="text" className="input-field" placeholder="Name" value={catFormData.name} onChange={e => setCatFormData({...catFormData, name: e.target.value})} style={{ flexGrow: 1 }} required />
                                    <input type="color" className="input-field" value={catFormData.color} onChange={e => setCatFormData({...catFormData, color: e.target.value})} style={{ width: '40px', padding: '0.2rem' }} />
                                    <button type="button" className="btn btn-primary" onClick={handleCategorySubmit}>Add</button>
                                </div>
                            ) : (
                                <select className="input-field" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required>
                                    <option value="">Select Expense Category</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            )}
                        </div>
                        <div className="input-group" style={{ flexGrow: 1, marginBottom: 0 }}>
                            <label className="input-label">Amount Limit</label>
                            <input type="number" step="0.01" className="input-field" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button type="submit" className="btn btn-primary" style={{ padding: '0.7rem 1.5rem' }}>Save</button>
                            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ padding: '0.7rem 1.5rem' }}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tab Bar */}
            <div className="tab-bar">
                <button className={`tab ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>Active Budgets</button>
                <button className={`tab ${activeTab === 'past' ? 'active' : ''}`} onClick={() => setActiveTab('past')}>Past Budgets</button>
            </div>

            {budgets.length === 0 ? (
                <div className="empty-state">
                    <p>No budgets set yet. Click "+ Add Budget" to get started!</p>
                </div>
            ) : (
                <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>
                    {/* Budget List */}
                    <div className="card" style={{ padding: '0.5rem 0' }}>
                        {budgets.map((b, index) => {
                            const spent = parseFloat(b.spent || 0);
                            const limit = parseFloat(b.amount);
                            const percentage = Math.min(Math.round((spent / limit) * 100), 100);
                            
                            const colors = [
                                { bg: '#fee2e2', color: '#ef4444' }, // Red (Housing)
                                { bg: '#ffedd5', color: '#f97316' }, // Orange (Food)
                                { bg: '#e0e7ff', color: '#3b82f6' }, // Blue (Transport)
                                { bg: '#fce7f3', color: '#ec4899' }, // Pink (Entertainment)
                                { bg: '#f3e8ff', color: '#a855f7' }  // Purple (Utilities)
                            ];
                            const theme = colors[index % colors.length];

                            return (
                                <div key={b.id} style={{ padding: '1.25rem 1.5rem', borderBottom: index === budgets.length - 1 ? 'none' : '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    {/* Icon */}
                                    <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: theme.bg, color: theme.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        {categoryIcons[b.category_name] || <DollarSign size={24} />}
                                    </div>
                                    
                                    {/* Content */}
                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '2rem' }}>
                                        {/* Category & Spent amount */}
                                        <div style={{ width: '140px', flexShrink: 0 }}>
                                            <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{b.category_name}</h4>
                                            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>${spent.toFixed(2)} spent</p>
                                        </div>
                                        
                                        {/* Progress Bar & Stats */}
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>${spent.toFixed(0)} / ${limit.toFixed(0)}</span>
                                                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: theme.color, minWidth: '35px', textAlign: 'right' }}>{percentage}%</span>
                                            </div>
                                            <div className="progress-bar" style={{ height: '6px' }}>
                                                <div className="progress-fill" style={{ width: `${percentage}%`, backgroundColor: theme.color }}></div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Delete action */}
                                    <button onClick={() => handleDelete(b.id)} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: '0.4rem', flexShrink: 0, transition: 'color 0.15s' }}
                                        onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
                                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-tertiary)'}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    {/* Budget Summary */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div className="card">
                            <h4 style={{ margin: '0 0 1.25rem 0', fontSize: '1rem', fontWeight: 600 }}>Budget Summary</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Budget</p>
                                    <p style={{ margin: '0.2rem 0 0 0', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>${totalBudget.toFixed(2)}</p>
                                </div>
                                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Spent</p>
                                    <p style={{ margin: '0.2rem 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>${totalSpent.toFixed(2)}</p>
                                </div>
                                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Remaining</p>
                                    <p style={{ margin: '0.2rem 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: 'var(--success)' }}>${remaining.toFixed(2)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Tip Card */}
                        <div className="card" style={{ display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                <span style={{ color: '#0ea5e9', fontWeight: 600, fontSize: '1rem' }}>Tip</span>
                                <Lightbulb size={18} color="#f59e0b" fill="#f59e0b" opacity={0.8} />
                            </div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600, lineHeight: 1.5, paddingRight: '2rem' }}>
                                {remaining > 0 
                                    ? `You're doing great!\nYou have $${remaining.toFixed(2)} left to spend this month.`
                                    : 'You\'ve exceeded your budget! Consider reviewing your expenses.'
                                }
                            </p>
                            <div style={{ position: 'absolute', right: '-1rem', bottom: '-1.5rem', opacity: 0.15, transform: 'rotate(-15deg)' }}>
                                <Wallet size={120} color="var(--accent-primary)" />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Budgets;
