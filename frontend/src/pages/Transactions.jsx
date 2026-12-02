import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { DEFAULT_CATEGORY_COLOR } from '../theme/colors';
import { Plus, Trash2, ChevronLeft, ChevronRight, MoreVertical, Filter, Calendar } from 'lucide-react';

const ITEMS_PER_PAGE = 8;

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);

    const [showForm, setShowForm] = useState(false);
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [activeMenuId, setActiveMenuId] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [editFormData, setEditFormData] = useState({});
    
    const [formData, setFormData] = useState({
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        category: ''
    });
    const [catFormData, setCatFormData] = useState({
        name: '',
        color: DEFAULT_CATEGORY_COLOR,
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

    const startEdit = (t) => {
        setEditingId(t.id);
        setEditFormData({
            amount: t.amount,
            date: t.date,
            description: t.description,
            category: t.category || ''
        });
        setActiveMenuId(null);
    };

    const handleSaveEdit = async () => {
        try {
            const res = await api.put(`finance/transactions/${editingId}/`, editFormData);
            setTransactions(transactions.map(t => t.id === editingId ? res.data : t));
            setEditingId(null);
        } catch (error) {
            console.error('Error updating transaction:', error);
        }
    };

    const handleCategorySubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('finance/categories/', catFormData);
            setCategories([...categories, res.data]);
            setFormData({ ...formData, category: res.data.id });
            setShowCategoryForm(false);
            setCatFormData({ name: '', color: DEFAULT_CATEGORY_COLOR, is_expense: true });
        } catch (error) {
            console.error('Error saving category:', error);
        }
    };

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            Loading transactions...
        </div>
    );

    const filtered = transactions.filter(t => {
        if (activeTab === 'all') return true;
        const cat = categories.find(c => c.id === t.category);
        const isExpense = cat ? cat.is_expense : true;
        if (activeTab === 'income') return !isExpense;
        if (activeTab === 'expenses') return isExpense;
        return true;
    });

    // Pagination
    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const paginatedData = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setCurrentPage(1);
    };

    return (
        <div>
            {/* Page Header */}
            <div className="page-header">
                <div className="page-header-text">
                    <h1>Transactions</h1>
                    <p>View and manage your income and expenses.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    <Plus size={18} /> Add Transaction
                </button>
            </div>

            {/* Add Transaction Form */}
            {showForm && (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <form onSubmit={handleSubmit} className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label">Amount</label>
                            <input type="number" step="0.01" className="input-field" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
                        </div>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label">Date</label>
                            <input type="date" className="input-field" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
                        </div>
                        <div className="input-group" style={{ marginBottom: 0 }}>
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
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label">Description</label>
                            <input type="text" className="input-field" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                        </div>
                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }} className="responsive-flex">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="submit" className="btn btn-primary">Save Transaction</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tab Bar and Filters Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div className="tab-bar" style={{ marginBottom: 0, borderBottom: 'none' }}>
                    <button className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => handleTabChange('all')}>All</button>
                    <button className={`tab ${activeTab === 'income' ? 'active' : ''}`} onClick={() => handleTabChange('income')}>Income</button>
                    <button className={`tab ${activeTab === 'expenses' ? 'active' : ''}`} onClick={() => handleTabChange('expenses')}>Expenses</button>
                </div>
                
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button className="btn btn-secondary" style={{ backgroundColor: 'white', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                        <Filter size={16} /> Filters
                    </button>
                    <button className="btn btn-secondary" style={{ backgroundColor: 'white', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                        <Calendar size={16} /> May 1 - May 31, 2024
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="card" style={{ padding: 0 }}>
                <div className="table-scroll">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Description</th>
                                <th>Category</th>
                                <th>Type</th>
                                <th>Amount</th>
                                <th style={{ textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedData.length === 0 ? (
                                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No transactions found.</td></tr>
                            ) : paginatedData.map(t => {
                                const cat = categories.find(c => c.id === t.category);
                                const isExpense = cat ? cat.is_expense : true;
                                const isEditing = editingId === t.id;

                                if (isEditing) {
                                    return (
                                        <tr key={t.id} style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                                            <td data-label="Date">
                                                <input type="date" className="input-field" style={{ padding: '0.2rem 0.4rem', fontSize: '0.85rem' }} value={editFormData.date} onChange={e => setEditFormData({...editFormData, date: e.target.value})} required />
                                            </td>
                                            <td data-label="Description">
                                                <input type="text" className="input-field" style={{ padding: '0.2rem 0.4rem', fontSize: '0.85rem', width: '100%' }} value={editFormData.description} onChange={e => setEditFormData({...editFormData, description: e.target.value})} />
                                            </td>
                                            <td data-label="Category">
                                                <select className="input-field" style={{ padding: '0.2rem 0.4rem', fontSize: '0.85rem' }} value={editFormData.category} onChange={e => setEditFormData({...editFormData, category: e.target.value})} required>
                                                    <option value="">Select Category</option>
                                                    {categories.map(cat => (
                                                        <option key={cat.id} value={cat.id}>{cat.name} ({cat.is_expense ? 'Expense' : 'Income'})</option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td data-label="Type" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                                {/* Type is determined by category, no input needed */}
                                                -
                                            </td>
                                            <td data-label="Amount">
                                                <input type="number" step="0.01" className="input-field" style={{ padding: '0.2rem 0.4rem', fontSize: '0.85rem', width: '90px' }} value={editFormData.amount} onChange={e => setEditFormData({...editFormData, amount: e.target.value})} required />
                                            </td>
                                            <td data-label="Actions" style={{ textAlign: 'center' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                                    <button onClick={handleSaveEdit} className="btn btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}>Save</button>
                                                    <button onClick={() => setEditingId(null)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}>Cancel</button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                }

                                return (
                                    <tr key={t.id}>
                                        <td data-label="Date">
                                            {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </td>
                                        <td data-label="Description" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                                            {t.description || '-'}
                                        </td>
                                        <td data-label="Category">
                                            <span style={{ 
                                                padding: '0.2rem 0.6rem', 
                                                borderRadius: 'var(--radius-full)', 
                                                backgroundColor: `${t.category_color}15`,
                                                color: t.category_color || 'var(--text-primary)',
                                                fontSize: '0.8rem',
                                                fontWeight: 500
                                            }}>
                                                {t.category_name || 'Uncategorized'}
                                            </span>
                                        </td>
                                        <td data-label="Type" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                            {isExpense ? 'Expense' : 'Income'}
                                        </td>
                                        <td data-label="Amount" style={{ fontWeight: 600, color: isExpense ? 'var(--danger)' : 'var(--success)' }}>
                                            {isExpense ? '-' : '+'}${parseFloat(t.amount).toFixed(2)}
                                        </td>
                                        <td data-label="Actions" style={{ textAlign: 'center', position: 'relative' }} onMouseLeave={() => setActiveMenuId(null)}>
                                            <button onClick={() => setActiveMenuId(activeMenuId === t.id ? null : t.id)} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: '0.4rem', borderRadius: 'var(--radius-sm)', transition: 'color 0.15s' }}
                                                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                                                onMouseLeave={e => { if(activeMenuId !== t.id) e.currentTarget.style.color = 'var(--text-tertiary)'; }}
                                            >
                                                <MoreVertical size={16} />
                                            </button>
                                            
                                            {activeMenuId === t.id && (
                                                <div style={{ 
                                                    position: 'absolute', right: '40px', top: '10px', 
                                                    background: 'white', border: '1px solid var(--border-color)', 
                                                    borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', 
                                                    zIndex: 10, display: 'flex', flexDirection: 'column', 
                                                    minWidth: '100px', overflow: 'hidden' 
                                                }}>
                                                    <button onClick={() => startEdit(t)} style={{ padding: '0.6rem 1rem', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', borderBottom: '1px solid var(--border-color)', fontSize: '0.85rem', color: 'var(--text-primary)' }}
                                                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                                                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button onClick={() => { setActiveMenuId(null); handleDelete(t.id); }} style={{ padding: '0.6rem 1rem', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', color: 'var(--danger)', fontSize: '0.85rem' }}
                                                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                                                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {filtered.length > ITEMS_PER_PAGE && (
                    <div className="pagination">
                        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                            <ChevronLeft size={16} />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <button key={page} className={currentPage === page ? 'active' : ''} onClick={() => setCurrentPage(page)}>
                                {page}
                            </button>
                        ))}
                        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                            <ChevronRight size={16} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Transactions;
