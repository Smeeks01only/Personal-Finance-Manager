import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Target, Trash2 } from 'lucide-react';

const Goals = () => {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    const [formData, setFormData] = useState({
        name: '',
        target_amount: '',
        deadline: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('goals/goals/');
            setGoals(res.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this goal?')) return;
        try {
            await api.delete(`goals/goals/${id}/`);
            setGoals(goals.filter(g => g.id !== id));
        } catch (error) {
            console.error('Error deleting:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = { ...formData };
            if (!data.deadline) delete data.deadline;
            const res = await api.post('goals/goals/', data);
            setGoals([...goals, res.data]);
            setShowForm(false);
            setFormData({ name: '', target_amount: '', deadline: '' });
        } catch (error) {
            console.error('Error saving goal:', error);
        }
    };

    const handleContribute = async (goalId, amount) => {
        if (!amount || amount <= 0) return;
        try {
            await api.post('goals/contributions/', {
                goal: goalId,
                amount: amount,
                date: new Date().toISOString().split('T')[0]
            });
            fetchData(); // Refresh to get updated current_amount
        } catch (error) {
            console.error('Error adding contribution:', error);
        }
    };

    if (loading) return <div>Loading goals...</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ margin: 0 }}>Savings Goals</h1>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    <Plus size={18} style={{ marginRight: '0.5rem' }} /> Add Goal
                </button>
            </div>

            {showForm && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <form onSubmit={handleSubmit} className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', alignItems: 'flex-end' }}>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label">Goal Name</label>
                            <input type="text" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                        </div>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label">Target Amount</label>
                            <input type="number" step="0.01" className="input-field" value={formData.target_amount} onChange={e => setFormData({...formData, target_amount: e.target.value})} required />
                        </div>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label">Deadline (Optional)</label>
                            <input type="date" className="input-field" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} />
                        </div>
                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }} className="responsive-flex">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="submit" className="btn btn-primary">Save Goal</button>
                        </div>
                    </form>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                {goals.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No savings goals set yet.</p>
                ) : goals.map(g => {
                    const progress = Math.min((parseFloat(g.current_amount) / parseFloat(g.target_amount)) * 100, 100);
                    return (
                        <div key={g.id} className="card" style={{ position: 'relative' }}>
                            <button onClick={() => handleDelete(g.id)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                                <Trash2 size={16} />
                            </button>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', borderRadius: 'var(--radius-md)' }}>
                                    <Target size={24} />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0 }}>{g.name}</h3>
                                    {g.deadline && <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>By {g.deadline}</span>}
                                </div>
                            </div>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                                <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>${parseFloat(g.current_amount).toFixed(2)}</span>
                                <span style={{ color: 'var(--text-secondary)' }}>of ${parseFloat(g.target_amount).toFixed(2)}</span>
                            </div>
                            
                            <div style={{ width: '100%', height: '10px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '1.5rem' }}>
                                <div style={{ width: `${progress}%`, height: '100%', backgroundColor: 'var(--success)', transition: 'width 0.5s ease' }}></div>
                            </div>

                            <form onSubmit={(e) => { e.preventDefault(); handleContribute(g.id, e.target.elements.amount.value); e.target.reset(); }} style={{ display: 'flex', gap: '0.5rem' }}>
                                <input type="number" step="0.01" name="amount" className="input-field" placeholder="Add funds" style={{ flexGrow: 1, padding: '0.5rem' }} required />
                                <button type="submit" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>Add</button>
                            </form>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Goals;
