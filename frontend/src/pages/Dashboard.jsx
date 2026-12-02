import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { CHART_PALETTE, COLORS } from '../theme/colors';
import { Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, ArrowRight } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS_PALETTE = CHART_PALETTE;

const Dashboard = () => {
    const [summary, setSummary] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [sumRes, transRes, catRes] = await Promise.all([
                    api.get('finance/transactions/summary/'),
                    api.get('finance/transactions/'),
                    api.get('finance/categories/')
                ]);
                setSummary(sumRes.data);
                setTransactions(transRes.data);
                setCategories(catRes.data);
                setLoading(false);
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            Loading dashboard...
        </div>
    );

    // Prepare data for Pie Chart (Expenses by Category)
    const expensesByCategory = transactions
        .filter(t => {
            if (!t.category || parseFloat(t.amount) <= 0 || !t.category_color) return false;
            // Determine if it's an expense using the categories list
            const cat = categories.find(c => c.id === t.category);
            // Default to true if not found, unless explicitly marked as income
            const isExpense = cat ? cat.is_expense : (t.is_expense !== false);
            return isExpense;
        })
        .reduce((acc, curr) => {
            if (curr.category_name) {
                if (!acc[curr.category_name]) acc[curr.category_name] = { name: curr.category_name, value: 0, color: curr.category_color };
                acc[curr.category_name].value += parseFloat(curr.amount);
            }
            return acc;
        }, {});

    const pieData = Object.values(expensesByCategory);
    const totalExpenseValue = pieData.reduce((sum, item) => sum + item.value, 0);

    // Prepare Income vs Expense Bar Chart Data
    const barDataMap = {};
    transactions.forEach(t => {
        if (!barDataMap[t.date]) barDataMap[t.date] = { dateStr: t.date, Income: 0, Expenses: 0 };
        
        const cat = categories.find(c => c.id === t.category);
        const isExpense = cat ? cat.is_expense : (t.is_expense !== false);

        if (isExpense) {
            barDataMap[t.date].Expenses += parseFloat(t.amount);
        } else {
            barDataMap[t.date].Income += parseFloat(t.amount);
        }
    });

    const sortedDates = Object.keys(barDataMap).sort();
    const recentBarData = sortedDates.slice(-6).map(d => ({
        date: new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        Income: barDataMap[d].Income,
        Expenses: barDataMap[d].Expenses
    }));
    
    // Fallback if empty
    const chartData = recentBarData.length > 0 ? recentBarData : [
        { date: 'No data', Income: 0, Expenses: 0 }
    ];

    const balance = summary?.balance || 0;
    const totalIncome = summary?.total_income || 0;
    const totalExpenses = summary?.total_expenses || 0;

    return (
        <div>
            {/* Page Header */}
            <div className="page-header">
                <div className="page-header-text">
                    <h1>Dashboard Overview</h1>
                    <p>Here's what's happening with your finances today.</p>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="stat-cards">
                <div className="stat-card balance">
                    <div className="stat-card-info">
                        <h4>Total Balance</h4>
                        <p className="stat-value" style={{ color: balance >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                            ${balance.toFixed(2)}
                        </p>
                        <span className={`stat-trend ${balance >= 0 ? 'up' : 'down'}`}>
                            {balance >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                            {balance >= 0 ? 'Positive' : 'Negative'} balance
                        </span>
                    </div>
                    <div className="stat-card-icon balance-icon">
                        <Wallet size={24} />
                    </div>
                </div>

                <div className="stat-card income">
                    <div className="stat-card-info">
                        <h4>Total Income</h4>
                        <p className="stat-value" style={{ color: 'var(--success)' }}>
                            ${totalIncome.toFixed(2)}
                        </p>
                        <span className="stat-trend up">
                            <TrendingUp size={12} /> All time
                        </span>
                    </div>
                    <div className="stat-card-icon income-icon">
                        <TrendingUp size={24} />
                    </div>
                </div>

                <div className="stat-card expenses">
                    <div className="stat-card-info">
                        <h4>Total Expenses</h4>
                        <p className="stat-value" style={{ color: 'var(--danger)' }}>
                            ${totalExpenses.toFixed(2)}
                        </p>
                        <span className="stat-trend down">
                            <TrendingDown size={12} /> All time
                        </span>
                    </div>
                    <div className="stat-card-icon expenses-icon">
                        <TrendingDown size={24} />
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="responsive-grid">
                {/* Income vs Expenses Bar Chart */}
                <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-primary)' }}>Income vs Expenses</h3>
                        <select className="input-field" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', width: 'auto', backgroundColor: 'transparent', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                            <option>This Month</option>
                            <option>Last Month</option>
                            <option>This Year</option>
                        </select>
                    </div>
                    <div style={{ flexGrow: 1, minHeight: 0, minWidth: 0, width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                                <XAxis 
                                    dataKey="date" 
                                    stroke="var(--text-tertiary)" 
                                    tick={{ fontSize: 11 }} 
                                    axisLine={false}
                                    tickLine={false}
                                    dy={10}
                                />
                                <YAxis 
                                    stroke="var(--text-tertiary)" 
                                    tick={{ fontSize: 11 }} 
                                    axisLine={{ stroke: 'var(--border-color)' }}
                                    tickLine={false}
                                    tickFormatter={(val) => val >= 1000 ? `$${(val/1000).toFixed(1)}k` : `$${val}`}
                                />
                                <Tooltip 
                                    cursor={{ fill: 'var(--bg-tertiary)', opacity: 0.4 }}
                                    contentStyle={{ 
                                        backgroundColor: COLORS.bgCard, 
                                        border: `1px solid ${COLORS.borderColor}`, 
                                        borderRadius: '8px',
                                        color: COLORS.textPrimary,
                                        fontSize: '0.85rem',
                                        boxShadow: COLORS.shadowMd
                                    }} 
                                />
                                <Legend 
                                    iconType="circle" 
                                    wrapperStyle={{ fontSize: '0.85rem', paddingTop: '20px', color: 'var(--text-secondary)' }} 
                                />
                                <Bar dataKey="Income" fill={COLORS.success} radius={[4, 4, 0, 0]} barSize={10} />
                                <Bar dataKey="Expenses" fill={COLORS.danger} radius={[4, 4, 0, 0]} barSize={10} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Expense Breakdown Donut Chart */}
                <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem' }}>Expense Breakdown</h3>
                    <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        {pieData.length > 0 ? (
                            <div className="donut-container" style={{ display: 'flex', width: '100%', alignItems: 'center', gap: '1rem', flexGrow: 1, flexWrap: 'wrap', justifyContent: 'center', minHeight: 0, minWidth: 0 }}>
                                <div style={{ flex: '1 1 200px', maxWidth: '280px', position: 'relative', minHeight: 0, minWidth: 0 }}>
                                    <ResponsiveContainer width="100%" height={250}>
                                        <PieChart>
                                            <Pie 
                                                data={pieData} 
                                                cx="50%" 
                                                cy="50%" 
                                                innerRadius={70} 
                                                outerRadius={100} 
                                                paddingAngle={3} 
                                                dataKey="value"
                                                stroke="none"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS_PALETTE[index % COLORS_PALETTE.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip 
                                                contentStyle={{ 
                                                    backgroundColor: COLORS.bgCard, 
                                                    border: `1px solid ${COLORS.borderColor}`, 
                                                    borderRadius: '8px',
                                                    color: COLORS.textPrimary,
                                                    fontSize: '0.85rem',
                                                    boxShadow: COLORS.shadowMd
                                                }} 
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    {/* Center label */}
                                    <div style={{ 
                                        position: 'absolute', top: '50%', left: '50%', 
                                        transform: 'translate(-50%, -50%)', textAlign: 'center' 
                                    }}>
                                        <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>${totalExpenseValue.toFixed(0)}</p>
                                        <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>Total</p>
                                    </div>
                                </div>

                                {/* Legend */}
                                <div className="donut-legend" style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '0.6rem', minWidth: '200px' }}>
                                    {pieData.map((item, index) => {
                                        const percentage = ((item.value / totalExpenseValue) * 100).toFixed(0);
                                        return (
                                            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: COLORS[index % COLORS.length] }}></div>
                                                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{item.name}</span>
                                                </div>
                                                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>${item.value.toFixed(0)}</span>
                                                    <span style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem', width: '25px', textAlign: 'right' }}>{percentage}%</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
                                No expense data available
                            </div>
                        )}
                        
                        {/* View All Link */}
                        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                            <Link to="/transactions" className="btn" style={{ 
                                display: 'inline-flex', alignItems: 'center', gap: '0.5rem', 
                                fontSize: '0.85rem', color: 'var(--accent-primary)', 
                                background: 'transparent', border: '1px solid var(--border-color)',
                                padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)'
                            }}>
                                View all expenses <ArrowRight size={14} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
