import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const Dashboard = () => {
    const [summary, setSummary] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [sumRes, transRes] = await Promise.all([
                    api.get('finance/transactions/summary/'),
                    api.get('finance/transactions/')
                ]);
                setSummary(sumRes.data);
                setTransactions(transRes.data);
                setLoading(false);
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    if (loading) return <div>Loading dashboard...</div>;

    // Prepare data for Pie Chart (Expenses by Category)
    const expensesByCategory = transactions
        .filter(t => t.category && parseFloat(t.amount) > 0 && t.category_color) // Simplistic filter for expenses (assuming all amounts are positive in DB but mapped to categories)
        .reduce((acc, curr) => {
            if (curr.category_name) {
                if (!acc[curr.category_name]) acc[curr.category_name] = { name: curr.category_name, value: 0, color: curr.category_color };
                acc[curr.category_name].value += parseFloat(curr.amount);
            }
            return acc;
        }, {});

    const pieData = Object.values(expensesByCategory);

    // Prepare data for Bar Chart (Income vs Expense)
    const barData = [
        { name: 'Income', amount: summary?.total_income || 0, fill: 'var(--success)' },
        { name: 'Expenses', amount: summary?.total_expenses || 0, fill: 'var(--danger)' }
    ];

    return (
        <div>
            <h1 style={{ marginBottom: '2rem' }}>Dashboard Overview</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card">
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: '0 0 0.5rem 0' }}>Total Balance</h3>
                    <h2 style={{ fontSize: '2.5rem', margin: 0, color: summary?.balance >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                        ${summary?.balance?.toFixed(2) || '0.00'}
                    </h2>
                </div>
                <div className="card">
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: '0 0 0.5rem 0' }}>Total Income</h3>
                    <h2 style={{ fontSize: '2rem', margin: 0, color: 'var(--success)' }}>
                        ${summary?.total_income?.toFixed(2) || '0.00'}
                    </h2>
                </div>
                <div className="card">
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: '0 0 0.5rem 0' }}>Total Expenses</h3>
                    <h2 style={{ fontSize: '2rem', margin: 0, color: 'var(--danger)' }}>
                        ${summary?.total_expenses?.toFixed(2) || '0.00'}
                    </h2>
                </div>
            </div>

            <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 1rem 0' }}>Income vs Expenses</h3>
                    <div style={{ flexGrow: 1 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                                <YAxis stroke="var(--text-secondary)" />
                                <Tooltip cursor={{fill: 'var(--bg-tertiary)'}} contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }} />
                                <Bar dataKey="amount" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 1rem 0' }}>Expense Breakdown</h3>
                    <div style={{ flexGrow: 1 }}>
                        {pieData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                                        {pieData.map((entry, index) => {
                                            const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];
                                            return <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />;
                                        })}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
                                No expense data available
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
