import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Trash2 } from 'lucide-react';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [formData, setFormData] = useState({
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        category: ''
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
            const [transRes, catRes] = await Promise.all([
                api.get('finance/transactions/'),
                api.get('finance/categories/')
            ]);
            setTransactions(transRes.data);
            setCategories(catRes.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this transaction?')) return;
        try {
            await api.delete(`finance/transactions/${id}/`);
            setTransactions(transactions.filter(t => t.id !== id));
        } catch (error) {
            console.error('Error deleting:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('finance/transactions/', formData);
            setTransactions([res.data, ...transactions]);
            setShowForm(false);
            setFormData({ ...formData, amount: '', description: '' });
        } catch (error) {
            console.error('Error saving transaction:', error);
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

    if (loading) return <div>Loading transactions...</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ margin: 0 }}>Transactions</h1>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    <Plus size={18} style={{ marginRight: '0.5rem' }} /> Add Transaction
                </button>
            </div>

            {showForm && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <form onSubmit={handleSubmit} className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="input-group">
                            <label className="input-label">Amount</label>
                            <input type="number" step="0.01" className="input-field" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Date</label>
                            <input type="date" className="input-field" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
                        </div>
                        <div className="input-group">
                            <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                Category
                                <span style={{ color: 'var(--accent-primary)', cursor: 'pointer', fontSize: '0.75rem' }} onClick={() => setShowCategoryForm(!showCategoryForm)}>
                                    {showCategoryForm ? 'Cancel New Category' : '+ New Category'}
                                </span>
                            </label>
                            
                            {showCategoryForm ? (
                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                    <input type="text" className="input-field" placeholder="Name" value={catFormData.name} onChange={e => setCatFormData({...catFormData, name: e.target.value})} style={{ flexGrow: 1 }} required />
                                    <input type="color" className="input-field" value={catFormData.color} onChange={e => setCatFormData({...catFormData, color: e.target.value})} style={{ width: '40px', padding: '0.2rem' }} />
                                    <select className="input-field" value={catFormData.is_expense} onChange={e => setCatFormData({...catFormData, is_expense: e.target.value === 'true'})}>
                                        <option value={true}>Expense</option>
                                        <option value={false}>Income</option>
                                    </select>
                                    <button type="button" className="btn btn-primary" onClick={handleCategorySubmit}>Add</button>
                                </div>
                            ) : (
                                <select className="input-field" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required>
                                    <option value="">Select Category</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name} ({cat.is_expense ? 'Expense' : 'Income'})</option>
                                    ))}
                                </select>
                            )}
                        </div>
                        <div className="input-group">
                            <label className="input-label">Description</label>
                            <input type="text" className="input-field" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                        </div>
                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }} className="responsive-flex">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="submit" className="btn btn-primary">Save Transaction</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card table-responsive" style={{ padding: 0 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--bg-tertiary)' }}>
                        <tr>
                            <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Date</th>
                            <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Description</th>
                            <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Category</th>
                            <th style={{ padding: '1rem', textAlign: 'right', color: 'var(--text-secondary)' }}>Amount</th>
                            <th style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.length === 0 ? (
                            <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No transactions found.</td></tr>
                        ) : transactions.map(t => (
                            <tr key={t.id} style={{ borderBottom: '1px solid var(--bg-tertiary)' }}>
                                <td style={{ padding: '1rem' }}>{t.date}</td>
                                <td style={{ padding: '1rem' }}>{t.description || '-'}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{ 
                                        padding: '0.25rem 0.5rem', 
                                        borderRadius: 'var(--radius-sm)', 
                                        backgroundColor: `${t.category_color}20`,
                                        color: t.category_color || 'var(--text-primary)',
                                        fontSize: '0.875rem'
                                    }}>
                                        {t.category_name || 'Uncategorized'}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right', fontWeight: '500' }}>
                                    ${parseFloat(t.amount).toFixed(2)}
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'center' }}>
                                    <button onClick={() => handleDelete(t.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.5rem' }}>
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Transactions;
