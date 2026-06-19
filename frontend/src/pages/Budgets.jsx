import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Trash2 } from 'lucide-react';

const Budgets = () => {
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    const [formData, setFormData] = useState({
        category: '',
        amount: '',
        month: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`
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

    if (loading) return <div>Loading budgets...</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ margin: 0 }}>Monthly Budgets</h1>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    <Plus size={18} style={{ marginRight: '0.5rem' }} /> Add Budget
                </button>
            </div>

            {showForm && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <form onSubmit={handleSubmit} className="responsive-flex" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                        <div className="input-group" style={{ flexGrow: 1, marginBottom: 0 }}>
                            <label className="input-label">Category</label>
                            <select className="input-field" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required>
                                <option value="">Select Expense Category</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="input-group" style={{ flexGrow: 1, marginBottom: 0 }}>
                            <label className="input-label">Amount Limit</label>
                            <input type="number" step="0.01" className="input-field" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>Save</button>
                        <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ padding: '0.75rem 1.5rem' }}>Cancel</button>
                    </form>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {budgets.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No budgets set yet.</p>
                ) : budgets.map(b => (
                    <div key={b.id} className="card" style={{ position: 'relative' }}>
                        <button onClick={() => handleDelete(b.id)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                            <Trash2 size={16} />
                        </button>
                        <h3 style={{ margin: '0 0 1rem 0' }}>{b.category_name}</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Budget: ${parseFloat(b.amount).toFixed(2)}</span>
                            {/* Would fetch actual spent here to calculate percentage */}
                            <span style={{ color: 'var(--accent-primary)' }}>Limit</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                            <div style={{ width: '0%', height: '100%', backgroundColor: 'var(--accent-primary)', transition: 'width 0.3s ease' }}></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Budgets;
