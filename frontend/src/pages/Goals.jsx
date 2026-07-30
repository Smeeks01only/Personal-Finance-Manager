import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Target, Trash2, Laptop, Shield, Plane, Car, Award, Home } from 'lucide-react';

// CircularProgress removed in favor of linear progress matching mockup

const Goals = () => {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    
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
            fetchData();
        } catch (error) {
            console.error('Error adding contribution:', error);
        }
    };

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            Loading goals...
        </div>
    );

    // Get goal status
    const getStatus = (g) => {
        const progress = parseFloat(g.current_amount) / parseFloat(g.target_amount);
        if (progress >= 1) return 'completed';
        if (progress > 0) return 'progress';
        return 'not-started';
    };

    // Filter by tab
    const filtered = goals.filter(g => {
        if (activeTab === 'all') return true;
        const status = getStatus(g);
        if (activeTab === 'progress') return status === 'progress';
        if (activeTab === 'completed') return status === 'completed';
        return true;
    });

    const statusLabels = {
        'completed': { text: 'Completed', class: 'badge-completed' },
        'progress': { text: 'In Progress', class: 'badge-progress' },
        'not-started': { text: 'Not Started', class: 'badge-not-started' }
    };

    return (
        <div>
            {/* Page Header */}
            <div className="page-header">
                <div className="page-header-text">
                    <h1>Goals</h1>
                    <p>Set financial goals and achieve what matters most.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    <Plus size={18} /> Add Goal
                </button>
            </div>

            {/* Add Goal Form */}
            {showForm && (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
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
                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }} className="responsive-flex">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="submit" className="btn btn-primary">Save Goal</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tab Bar */}
            <div className="tab-bar">
                <button className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All Goals</button>
                <button className={`tab ${activeTab === 'progress' ? 'active' : ''}`} onClick={() => setActiveTab('progress')}>In Progress</button>
                <button className={`tab ${activeTab === 'completed' ? 'active' : ''}`} onClick={() => setActiveTab('completed')}>Completed</button>
            </div>

            {/* Goals Grid */}
            {filtered.length === 0 ? (
                <div className="empty-state">
                    <p>No goals found. Click "+ Add Goal" to get started!</p>
                </div>
            ) : (
                <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    {filtered.map((g, index) => {
                        const current = parseFloat(g.current_amount);
                        const target = parseFloat(g.target_amount);
                        const progress = Math.min((current / target) * 100, 100);
                        const status = getStatus(g);
                        
                        // Custom badge styles to match mockup
                        let badgeStyle = { bg: 'var(--bg-tertiary)', color: 'var(--text-secondary)' };
                        if (status === 'progress') badgeStyle = { bg: '#e0f2fe', color: '#0284c7' }; // Light blue
                        if (status === 'completed') badgeStyle = { bg: '#dcfce7', color: '#16a34a' }; // Light green
                        
                        const statusText = status === 'completed' ? 'Completed' : status === 'progress' ? 'In Progress' : 'Not Started';

                        // Intelligent theme matching based on goal name
                        const getGoalTheme = (name) => {
                            const lowerName = name.toLowerCase();
                            if (lowerName.includes('laptop') || lowerName.includes('pc') || lowerName.includes('mac') || lowerName.includes('computer')) {
                                return { bg: '#e0e7ff', color: '#3b82f6', icon: <Laptop size={24} /> };
                            }
                            if (lowerName.includes('emergency') || lowerName.includes('save') || lowerName.includes('fund')) {
                                return { bg: '#dcfce7', color: '#22c55e', icon: <Shield size={24} /> };
                            }
                            if (lowerName.includes('vacation') || lowerName.includes('trip') || lowerName.includes('travel') || lowerName.includes('holiday')) {
                                return { bg: '#f3e8ff', color: '#a855f7', icon: <Plane size={24} /> };
                            }
                            if (lowerName.includes('car') || lowerName.includes('vehicle') || lowerName.includes('auto')) {
                                return { bg: '#f1f5f9', color: '#64748b', icon: <Car size={24} /> };
                            }
                            if (lowerName.includes('house') || lowerName.includes('home') || lowerName.includes('rent')) {
                                return { bg: '#fce7f3', color: '#ec4899', icon: <Home size={24} /> }; // Pink
                            }
                            // Default fallbacks using a stable hash so it doesn't change randomly
                            const fallbacks = [
                                { bg: '#ffedd5', color: '#f97316', icon: <Target size={24} /> },
                                { bg: '#e0e7ff', color: '#3b82f6', icon: <Target size={24} /> },
                                { bg: '#dcfce7', color: '#22c55e', icon: <Target size={24} /> },
                                { bg: '#f3e8ff', color: '#a855f7', icon: <Target size={24} /> }
                            ];
                            let hash = 0;
                            for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
                            return fallbacks[hash % fallbacks.length];
                        };
                        
                        const theme = getGoalTheme(g.name);

                        return (
                            <div key={g.id} className="card" style={{ position: 'relative', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                {/* Delete button */}
                                <button onClick={() => handleDelete(g.id)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', transition: 'color 0.15s' }}
                                    onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
                                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-tertiary)'}
                                >
                                    <Trash2 size={16} />
                                </button>

                                {/* Top row: icon + name */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingRight: '2rem' }}>
                                    <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: theme.bg, color: theme.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        {theme.icon}
                                    </div>
                                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>{g.name}</h3>
                                </div>

                                {/* Progress stats & bar */}
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.5rem' }}>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                                            ${current.toFixed(2)} / ${target.toFixed(2)}
                                        </span>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: theme.color }}>
                                            {Math.round(progress)}%
                                        </span>
                                    </div>
                                    <div className="progress-bar" style={{ height: '6px', background: 'var(--bg-tertiary)' }}>
                                        <div className="progress-fill" style={{ width: `${progress}%`, backgroundColor: theme.color }}></div>
                                    </div>
                                </div>

                                {/* Bottom row: deadline + status */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                                        Target: {g.deadline ? new Date(g.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No deadline'}
                                    </span>
                                    <span style={{ 
                                        padding: '0.2rem 0.6rem', 
                                        borderRadius: 'var(--radius-full)', 
                                        backgroundColor: badgeStyle.bg, 
                                        color: badgeStyle.color, 
                                        fontSize: '0.75rem', 
                                        fontWeight: 600 
                                    }}>
                                        {statusText}
                                    </span>
                                </div>

                                {/* Contribute form (kept for functionality, separated at bottom) */}
                                {status !== 'completed' && (
                                    <form onSubmit={(e) => { e.preventDefault(); handleContribute(g.id, e.target.elements.amount.value); e.target.reset(); }} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                        <input type="number" step="0.01" name="amount" className="input-field" placeholder="Add funds" style={{ flexGrow: 1, padding: '0.5rem 0.75rem', fontSize: '0.85rem' }} required />
                                        <button type="submit" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Add</button>
                                    </form>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Motivational Footer */}
            <div className="card" style={{ background: '#f5f3ff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', marginTop: '2rem', border: 'none' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <Award size={20} color="#8b5cf6" />
                        <span style={{ color: '#8b5cf6', fontWeight: 600, fontSize: '1rem' }}>Stay Consistent</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Small steps today lead to big achievements tomorrow. Keep saving!</p>
                </div>
                <div style={{ fontSize: '2.5rem' }}>
                    🎯
                </div>
            </div>
        </div>
    );
};

export default Goals;
