import React, { useState, useCallback, useMemo } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, ScrollView, StyleSheet, RefreshControl, Dimensions, TouchableOpacity } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { TrendingUp, TrendingDown, DollarSign, Wallet, ChevronRight } from 'lucide-react-native';
import { useCurrency } from '../context/CurrencyContext';

const screenWidth = Dimensions.get('window').width;

// ─── Custom Stacked Bar Chart ───────────────────────────────
function CustomBarChart({ data, totalIncome, totalExpenses, formatCurrency }) {
    const { theme } = useTheme();
    const cs = useMemo(() => createCs(theme), [theme]);
    const chartHeight = 220;
    const barMaxHeight = 180;
    
    // Calculate max value for scale
    const allTotals = data.map(d => d.income + d.expense);
    const maxVal = Math.max(...allTotals, 1);
    
    // Generate nice Y-axis ticks
    const tickCount = 5;
    const niceMax = Math.ceil(maxVal / 5) * 5 || 10;
    const ticks = [];
    for (let i = tickCount; i >= 0; i--) {
        ticks.push(Math.round((niceMax / tickCount) * i));
    }
    
    const barWidth = data.length === 1 ? 60 : Math.min(50, (screenWidth - 160) / data.length);
    const net = totalIncome - totalExpenses;

    return (
        <View>
            {/* Legend row */}
            <View style={cs.legendRow}>
                <View style={cs.legendItem}>
                    <View style={[cs.legendDot, { backgroundColor: theme.colors.success }]} />
                    <Text style={cs.legendText}>Income</Text>
                </View>
                <View style={cs.legendItem}>
                    <View style={[cs.legendDot, { backgroundColor: theme.colors.danger }]} />
                    <Text style={cs.legendText}>Expenses</Text>
                </View>
            </View>
            
            {/* Chart area */}
            <View style={cs.chartArea}>
                {/* Y-axis labels */}
                <View style={cs.yAxis}>
                    {ticks.map((t, i) => (
                        <Text key={i} style={cs.yLabel}>${t}</Text>
                    ))}
                </View>
                
                {/* Grid + bars */}
                <View style={cs.gridArea}>
                    {/* Grid lines */}
                    {ticks.map((_, i) => (
                        <View key={i} style={[cs.gridLine, { top: (i / tickCount) * barMaxHeight }]} />
                    ))}
                    
                    {/* Bars */}
                    <View style={cs.barsRow}>
                        {data.map((d, i) => {
                            const incomeH = (d.income / niceMax) * barMaxHeight;
                            const expenseH = (d.expense / niceMax) * barMaxHeight;
                            const totalH = incomeH + expenseH;
                            
                            return (
                                <View key={i} style={cs.barGroup}>
                                    {/* Stacked bar */}
                                    <View style={[cs.barStack, { height: barMaxHeight }]}>
                                        <View style={{ flex: 1 }} />
                                        <View style={{ height: totalH }}>
                                            {/* Expense on top (red) */}
                                            {d.expense > 0 && (
                                                <View style={[cs.barSegment, { height: expenseH, backgroundColor: theme.colors.danger, borderTopLeftRadius: 4, borderTopRightRadius: 4 }]}>
                                                    <Text style={cs.barLabel}>{formatCurrency(d.expense)}</Text>
                                                </View>
                                            )}
                                            {/* Income on bottom (green) */}
                                            {d.income > 0 && (
                                                <View style={[cs.barSegment, { height: incomeH, backgroundColor: theme.colors.success, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, borderTopLeftRadius: d.expense > 0 ? 0 : 4, borderTopRightRadius: d.expense > 0 ? 0 : 4 }]}>
                                                    <Text style={cs.barLabel}>{formatCurrency(d.income)}</Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                    <Text style={cs.xLabel}>{d.month}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>
            </View>
            
            {/* Summary card */}
            <View style={cs.summaryCard}>
                <View style={cs.summaryRow}>
                    <View style={[cs.legendDot, { backgroundColor: theme.colors.success }]} />
                    <Text style={cs.summaryLabel}>Income</Text>
                    <Text style={cs.summaryVal}>{formatCurrency(totalIncome)}</Text>
                </View>
                <View style={cs.summaryRow}>
                    <View style={[cs.legendDot, { backgroundColor: theme.colors.danger }]} />
                    <Text style={cs.summaryLabel}>Expenses</Text>
                    <Text style={cs.summaryVal}>{formatCurrency(totalExpenses)}</Text>
                </View>
                <View style={[cs.summaryRow, { borderTopWidth: 1, borderTopColor: theme.colors.borderColor, paddingTop: 8, marginTop: 4 }]}>
                    <Text style={[cs.summaryLabel, { fontWeight: '700' }]}>Net</Text>
                    <Text style={[cs.summaryVal, { color: net >= 0 ? theme.colors.success : theme.colors.danger, fontWeight: '700' }]}>{formatCurrency(net)}</Text>
                </View>
            </View>
        </View>
    );
}

// ─── Custom Donut Chart ─────────────────────────────────────
function CustomDonutChart({ data, totalExpenses, formatCurrency }) {
    const { theme } = useTheme();
    const ds = useMemo(() => createDs(theme), [theme]);
    const size = 130;
    const strokeWidth = 24;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const center = size / 2;
    
    const colors = theme.colors.chartPalette;
    
    // Calculate segments
    let accumulatedOffset = 0;
    const segments = data.map((item, index) => {
        const percentage = totalExpenses > 0 ? item.total / totalExpenses : 0;
        const strokeDash = percentage * circumference;
        const offset = accumulatedOffset;
        accumulatedOffset += strokeDash;
        return {
            ...item,
            color: colors[index % colors.length],
            strokeDash,
            offset,
            percentage: (percentage * 100).toFixed(0)
        };
    });
    
    // Find top category
    const topCategory = data.length > 0 
        ? data.reduce((max, item) => item.total > max.total ? item : max, data[0])
        : null;
    const topPercent = topCategory && totalExpenses > 0 
        ? ((topCategory.total / totalExpenses) * 100).toFixed(0) 
        : 0;

    return (
        <View>
            <View style={ds.donutRow}>
                {/* Donut SVG */}
                <View style={[ds.donutWrap, { width: size, height: size }]}>
                    <Svg width={size} height={size}>
                        {/* Background circle */}
                        <Circle
                            cx={center}
                            cy={center}
                            r={radius}
                            stroke={theme.colors.borderColor}
                            strokeWidth={strokeWidth}
                            fill="none"
                        />
                        {/* Data segments */}
                        <G rotation="-90" origin={`${center}, ${center}`}>
                            {segments.map((seg, i) => (
                                <Circle
                                    key={i}
                                    cx={center}
                                    cy={center}
                                    r={radius}
                                    stroke={seg.color}
                                    strokeWidth={strokeWidth}
                                    fill="none"
                                    strokeDasharray={`${seg.strokeDash} ${circumference - seg.strokeDash}`}
                                    strokeDashoffset={-seg.offset}
                                    strokeLinecap="butt"
                                />
                            ))}
                        </G>
                    </Svg>
                    {/* Center text */}
                    <View style={ds.centerLabel}>
                        <Text style={ds.centerSmall}>Total Expenses</Text>
                        <Text style={ds.centerBig}>{formatCurrency(totalExpenses)}</Text>
                    </View>
                </View>
                
                {/* Category legend */}
                <View style={ds.catList}>
                    {segments.map((seg, i) => (
                        <View key={i} style={ds.catRow}>
                            <View style={[ds.catDot, { backgroundColor: seg.color }]} />
                            <View style={{ flex: 1, flexShrink: 1 }}>
                                <Text style={ds.catName} numberOfLines={2}>{seg.category__name}</Text>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                    <Text style={ds.catAmount}>{formatCurrency(seg.total)}</Text>
                                    <Text style={ds.catPercent}>{seg.percentage}%</Text>
                                </View>
                            </View>
                        </View>
                    ))}
                </View>
            </View>
            
            {/* Top category footer */}
            {topCategory && (
                <View style={ds.topCatCard}>
                    <View style={ds.topCatIcon}>
                        <TrendingUp size={16} color={theme.colors.accentPrimary} />
                    </View>
                    <View>
                        <Text style={ds.topCatLabel}>Top Category</Text>
                        <Text style={ds.topCatName}>{topCategory.category__name}</Text>
                    </View>
                    <Text style={ds.topCatPercent}>{topPercent}%</Text>
                </View>
            )}
        </View>
    );
}

// ─── Main Dashboard Screen ──────────────────────────────────
export default function DashboardScreen({ navigation }) {
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const { formatCurrency } = useCurrency();
    const [summary, setSummary] = useState({
        total_balance: 0,
        total_income: 0,
        total_expenses: 0,
        monthly_income: 0,
        monthly_expenses: 0,
        income_change: 0,
        expense_change: 0,
        expenses_by_category: [],
        monthly_data: []
    });
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchSummary = async () => {
        try {
            const [sumRes, transRes, catRes] = await Promise.all([
                api.get('finance/transactions/summary/'),
                api.get('finance/transactions/'),
                api.get('finance/categories/')
            ]);
            
            const transactions = transRes.data || [];
            const categories = catRes.data || [];

            // Compute expenses by category
            const expensesMap = {};
            transactions.forEach(t => {
                const cat = categories.find(c => c.id === t.category);
                const isExpense = cat ? cat.is_expense : (t.is_expense !== false);
                if (isExpense && parseFloat(t.amount) > 0) {
                    const catName = cat ? cat.name : (t.category_name || 'Other');
                    if (!expensesMap[catName]) expensesMap[catName] = 0;
                    expensesMap[catName] += parseFloat(t.amount);
                }
            });
            const expenses_by_category = Object.keys(expensesMap).map(k => ({
                category__name: k,
                total: expensesMap[k]
            }));

            // Compute daily data for bar chart
            const barDataMap = {};
            transactions.forEach(t => {
                if (!barDataMap[t.date]) barDataMap[t.date] = { income: 0, expense: 0 };
                const cat = categories.find(c => c.id === t.category);
                const isExpense = cat ? cat.is_expense : (t.is_expense !== false);
                if (isExpense) {
                    barDataMap[t.date].expense += parseFloat(t.amount);
                } else {
                    barDataMap[t.date].income += parseFloat(t.amount);
                }
            });

            const sortedDates = Object.keys(barDataMap).sort();
            const monthly_data = sortedDates.map(d => {
                const dateObj = new Date(d);
                const userTimezoneOffset = dateObj.getTimezoneOffset() * 60000;
                const adjustedDate = new Date(dateObj.getTime() + userTimezoneOffset);
                return {
                    month: adjustedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    income: barDataMap[d].income,
                    expense: barDataMap[d].expense
                };
            });

            setSummary({
                total_balance: sumRes.data.balance || 0,
                total_income: sumRes.data.total_income || 0,
                total_expenses: sumRes.data.total_expenses || 0,
                monthly_income: sumRes.data.monthly_income || 0,
                monthly_expenses: sumRes.data.monthly_expenses || 0,
                income_change: sumRes.data.income_change || 0,
                expense_change: sumRes.data.expense_change || 0,
                expenses_by_category,
                monthly_data
            });
        } catch (err) {
            console.error('Failed to fetch summary', err);
        } finally {
            setLoading(false);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchSummary();
        setRefreshing(false);
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchSummary();
        }, [])
    );

    const StatCard = ({ icon: Icon, iconColor, iconBg, title, amount, percentage, onNavigate }) => {
        const isPositive = percentage >= 0;
        const badgeColor = isPositive ? theme.colors.success : theme.colors.danger;
        const badgeBg = isPositive ? theme.colors.successBg : theme.colors.dangerBg;
        
        return (
            <View style={styles.cardWrapper}>
                <View style={styles.cardContent}>
                    <View style={[styles.bigIconBg, { backgroundColor: iconBg }]}>
                        <Icon size={24} color={iconColor} />
                    </View>
                    <View style={styles.cardRight}>
                        <Text style={styles.cardTitle}>{title}</Text>
                        <Text style={styles.cardAmount}>{amount}</Text>
                        
                        {percentage !== undefined && (
                            <View style={[styles.badge, { backgroundColor: badgeBg }]}>
                                {isPositive ? <TrendingUp size={12} color={badgeColor} /> : <TrendingDown size={12} color={badgeColor} />}
                                <Text style={[styles.badgeText, { color: badgeColor }]}>
                                    {isPositive ? '+' : ''}{percentage}% vs last month
                                </Text>
                            </View>
                        )}
                    </View>
                </View>
                
                <TouchableOpacity onPress={onNavigate} style={styles.viewDetailsRow}>
                    <Text style={styles.viewDetailsText}>View details {'>'}</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <ScrollView 
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <View style={styles.statsGrid}>
                <StatCard 
                    icon={Wallet} 
                    iconColor={theme.colors.info} 
                    iconBg={theme.colors.infoBg} 
                    title="Total Balance" 
                    amount={formatCurrency(summary.total_balance)} 
                    onNavigate={() => navigation.navigate('Transactions', { filter: 'All' })}
                />
                <StatCard 
                    icon={TrendingUp} 
                    iconColor={theme.colors.success} 
                    iconBg={theme.colors.successBg} 
                    title="Monthly Income" 
                    amount={formatCurrency(summary.monthly_income)} 
                    percentage={summary.income_change}
                    onNavigate={() => navigation.navigate('Transactions', { filter: 'Income' })}
                />
                <StatCard 
                    icon={TrendingDown} 
                    iconColor={theme.colors.danger} 
                    iconBg={theme.colors.dangerBg} 
                    title="Monthly Expenses" 
                    amount={formatCurrency(summary.monthly_expenses)} 
                    percentage={summary.expense_change}
                    onNavigate={() => navigation.navigate('Transactions', { filter: 'Expenses' })}
                />
            </View>

            {/* Income vs Expenses Bar Chart */}
            <View style={styles.chartContainer}>
                <Text style={styles.chartTitle}>Income vs Expenses</Text>
                {summary.monthly_data.length > 0 ? (
                    <CustomBarChart 
                        data={summary.monthly_data} 
                        totalIncome={summary.total_income}
                        totalExpenses={summary.total_expenses}
                        formatCurrency={formatCurrency}
                    />
                ) : (
                    <Text style={styles.emptyText}>No transaction data yet</Text>
                )}
            </View>

            {/* Expenses by Category Donut Chart */}
            <View style={styles.chartContainer}>
                <Text style={styles.chartTitle}>Expenses by Category</Text>
                {summary.expenses_by_category.length > 0 ? (
                    <CustomDonutChart 
                        data={summary.expenses_by_category}
                        totalExpenses={summary.total_expenses}
                        formatCurrency={formatCurrency}
                    />
                ) : (
                    <Text style={styles.emptyText}>No expense data yet</Text>
                )}
            </View>
            
            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

// ─── Bar Chart Styles ───────────────────────────────────────
const createCs = (theme) => StyleSheet.create({
    legendRow: { flexDirection: 'row', gap: 16, marginBottom: 16 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { fontSize: 12, color: theme.colors.textSecondary },
    
    chartArea: { flexDirection: 'row', height: 220, marginBottom: 16 },
    yAxis: { width: 40, justifyContent: 'space-between', alignItems: 'flex-end', paddingRight: 8, paddingBottom: 24 },
    yLabel: { fontSize: 10, color: theme.colors.textTertiary },
    
    gridArea: { flex: 1, position: 'relative' },
    gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: theme.colors.bgTertiary },
    barsRow: { flex: 1, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-end', paddingBottom: 24, height: '100%' },
    barGroup: { alignItems: 'center' },
    barStack: { justifyContent: 'flex-end', width: 40 },
    barSegment: { justifyContent: 'center', alignItems: 'center', minHeight: 20 },
    barLabel: { color: theme.colors.textOnAccent, fontSize: 10, fontWeight: '700' },
    xLabel: { fontSize: 11, color: theme.colors.textSecondary, marginTop: 6 },
    
    summaryCard: { 
        backgroundColor: theme.colors.bgPrimary, borderRadius: 10, padding: 14, 
        borderWidth: 1, borderColor: theme.colors.borderColor 
    },
    summaryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
    summaryLabel: { flex: 1, fontSize: 13, color: theme.colors.textSecondary },
    summaryVal: { fontSize: 13, fontWeight: '600', color: theme.colors.textPrimary },
});

// ─── Donut Chart Styles ─────────────────────────────────────
const createDs = (theme) => StyleSheet.create({
    donutRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    donutWrap: { position: 'relative', width: 160, height: 160 },
    centerLabel: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
    centerSmall: { fontSize: 10, color: theme.colors.textTertiary, marginBottom: 2 },
    centerBig: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
    
    catList: { flex: 1, gap: 12 },
    catRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    catDot: { width: 10, height: 10, borderRadius: 5 },
    catName: { fontSize: 13, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 2 },
    catAmount: { fontSize: 12, color: theme.colors.textSecondary },
    catPercent: { fontSize: 12, color: theme.colors.textTertiary },
    
    topCatCard: { 
        flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 20,
        backgroundColor: theme.colors.bgPrimary, borderRadius: 10, padding: 12,
        borderWidth: 1, borderColor: theme.colors.borderColor
    },
    topCatIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: theme.colors.infoBg, justifyContent: 'center', alignItems: 'center' },
    topCatLabel: { fontSize: 10, color: theme.colors.textTertiary },
    topCatName: { fontSize: 13, fontWeight: '700', color: theme.colors.textPrimary },
    topCatPercent: { marginLeft: 'auto', fontSize: 16, fontWeight: '800', color: theme.colors.accentPrimary },
});

// ─── Main Styles ────────────────────────────────────────────
const createStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.bgPrimary,
        padding: 16,
    },
    statsGrid: {
        gap: 12,
        marginBottom: 24,
    },
    cardWrapper: {
        backgroundColor: theme.colors.bgCard,
        borderRadius: 16,
        padding: 16,
        ...theme.shadows.sm,
    },
    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    bigIconBg: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardRight: {
        flex: 1,
        paddingLeft: 16,
    },
    cardTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.textSecondary,
        marginBottom: 4,
    },
    cardAmount: {
        fontSize: 24,
        fontWeight: '800',
        color: theme.colors.textPrimary,
        letterSpacing: -0.5,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 16,
        marginTop: 4,
        gap: 4,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '600',
    },
    viewDetailsRow: {
        alignItems: 'flex-end',
        marginTop: 8,
    },
    viewDetailsText: {
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.accentPrimary,
    },
    chartContainer: {
        backgroundColor: theme.colors.bgCard,
        borderRadius: theme.radius.lg,
        padding: 20,
        marginBottom: 24,
        ...theme.shadows.sm,
    },
    chartTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
        marginBottom: 16,
    },
    emptyText: {
        textAlign: 'center',
        color: theme.colors.textTertiary,
        paddingVertical: 40,
        fontSize: 14,
    }
});
