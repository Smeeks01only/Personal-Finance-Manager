import React, { useState, useCallback, useMemo } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, ScrollView, StyleSheet, RefreshControl, Dimensions } from 'react-native';
import Svg, { Rect, Line, G, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { TrendingUp, TrendingDown, DollarSign, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react-native';
import { useCurrency } from '../context/CurrencyContext';

const screenWidth = Dimensions.get('window').width;

// ─── 6-Month Trend Bar Chart ─────────────────────────────────
function TrendChart({ data }) {
    const { theme } = useTheme();
    const tc = useMemo(() => createTc(theme), [theme]);
    const chartWidth = screenWidth - 80;
    const chartHeight = 180;
    const barAreaHeight = 150;
    const groupWidth = chartWidth / data.length;
    const barWidth = groupWidth * 0.3;
    const gap = 4;

    const maxVal = Math.max(...data.map(d => Math.max(d.income, d.expense)), 1);
    const niceMax = Math.ceil(maxVal / 5) * 5 || 10;

    return (
        <View style={{ alignItems: 'center' }}>
            <Svg width={chartWidth} height={chartHeight}>
                {/* Grid lines */}
                {[0, 1, 2, 3, 4].map(i => {
                    const y = (i / 4) * barAreaHeight;
                    return (
                        <Line key={i} x1={0} y1={y} x2={chartWidth} y2={y} stroke={theme.colors.borderColor} strokeWidth={1} />
                    );
                })}

                {/* Bar pairs */}
                {data.map((d, i) => {
                    const groupX = i * groupWidth + groupWidth / 2;
                    const incomeH = (d.income / niceMax) * barAreaHeight;
                    const expenseH = (d.expense / niceMax) * barAreaHeight;

                    return (
                        <G key={i}>
                            {/* Income bar */}
                            <Rect
                                x={groupX - barWidth - gap / 2}
                                y={barAreaHeight - incomeH}
                                width={barWidth}
                                height={incomeH}
                                fill={theme.colors.success}
                                rx={4}
                            />
                            {/* Expense bar */}
                            <Rect
                                x={groupX + gap / 2}
                                y={barAreaHeight - expenseH}
                                width={barWidth}
                                height={expenseH}
                                fill={theme.colors.danger}
                                rx={4}
                            />
                            {/* Label */}
                            <SvgText
                                x={groupX}
                                y={barAreaHeight + 16}
                                fontSize={11}
                                fill={theme.colors.textSecondary}
                                textAnchor="middle"
                            >
                                {d.label}
                            </SvgText>
                        </G>
                    );
                })}
            </Svg>

            {/* Legend */}
            <View style={tc.legendRow}>
                <View style={tc.legendItem}>
                    <View style={[tc.legendDot, { backgroundColor: theme.colors.success }]} />
                    <Text style={tc.legendText}>Income</Text>
                </View>
                <View style={tc.legendItem}>
                    <View style={[tc.legendDot, { backgroundColor: theme.colors.danger }]} />
                    <Text style={tc.legendText}>Expenses</Text>
                </View>
            </View>
        </View>
    );
}

// ─── Main Analysis Screen ────────────────────────────────────
export default function AnalysisScreen() {
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const { formatCurrency: fmt } = useCurrency();
    const [data, setData] = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    const fetchAnalytics = async () => {
        try {
            const res = await api.get('finance/transactions/analytics/');
            setData(res.data);
        } catch (err) {
            console.error('Failed to fetch analytics', err);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchAnalytics();
        setRefreshing(false);
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchAnalytics();
        }, [])
    );

    const ChangeBadge = ({ value }) => {
        const isPositive = value >= 0;
        const color = isPositive ? theme.colors.success : theme.colors.danger;
        const bg = isPositive ? theme.colors.successBg : theme.colors.dangerBg;
        const Icon = isPositive ? ArrowUpRight : ArrowDownRight;
        return (
            <View style={[styles.changeBadge, { backgroundColor: bg }]}>
                <Icon size={12} color={color} />
                <Text style={[styles.changeBadgeText, { color }]}>
                    {isPositive ? '+' : ''}{value}%
                </Text>
            </View>
        );
    };

    if (!data) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={styles.emptyText}>Loading analytics...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            {/* ── Section: All-Time Summary ── */}
            <Text style={styles.sectionTitle}>All-Time Summary</Text>
            <View style={styles.rowCards}>
                <View style={[styles.miniCard, { flex: 1 }]}>
                    <View style={[styles.miniIconBg, { backgroundColor: theme.colors.successBg }]}>
                        <TrendingUp size={18} color={theme.colors.success} />
                    </View>
                    <Text style={styles.miniLabel}>Total Income</Text>
                    <Text style={[styles.miniValue, { color: theme.colors.success }]}>{fmt(data.all_time_income)}</Text>
                </View>
                <View style={[styles.miniCard, { flex: 1 }]}>
                    <View style={[styles.miniIconBg, { backgroundColor: theme.colors.dangerBg }]}>
                        <TrendingDown size={18} color={theme.colors.danger} />
                    </View>
                    <Text style={styles.miniLabel}>Total Expenses</Text>
                    <Text style={[styles.miniValue, { color: theme.colors.danger }]}>{fmt(data.all_time_expenses)}</Text>
                </View>
            </View>
            <View style={styles.netCard}>
                <View style={[styles.miniIconBg, { backgroundColor: theme.colors.infoBg }]}>
                    <DollarSign size={18} color={theme.colors.info} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.miniLabel}>All-Time Net Balance</Text>
                    <Text style={[styles.netValue, { color: data.all_time_net >= 0 ? theme.colors.success : theme.colors.danger }]}>
                        {fmt(data.all_time_net)}
                    </Text>
                </View>
            </View>

            {/* ── Section: Monthly Comparison ── */}
            <Text style={styles.sectionTitle}>Monthly Comparison</Text>
            <View style={styles.comparisonCard}>
                {/* Header */}
                <View style={styles.compHeader}>
                    <View style={{ flex: 1 }} />
                    <Text style={[styles.compColLabel, { flex: 1 }]}>{data.current_month.label}</Text>
                    <Text style={[styles.compColLabel, { flex: 1 }]}>{data.previous_month.label}</Text>
                    <Text style={[styles.compColLabel, { flex: 0.7 }]}>Change</Text>
                </View>

                {/* Income Row */}
                <View style={styles.compRow}>
                    <View style={styles.compRowLabel}>
                        <View style={[styles.compDot, { backgroundColor: theme.colors.success }]} />
                        <Text style={styles.compText}>Income</Text>
                    </View>
                    <Text style={[styles.compVal, { flex: 1 }]}>{fmt(data.current_month.income)}</Text>
                    <Text style={[styles.compVal, { flex: 1 }]}>{fmt(data.previous_month.income)}</Text>
                    <View style={{ flex: 0.7 }}>
                        <ChangeBadge value={data.income_change} />
                    </View>
                </View>

                {/* Expenses Row */}
                <View style={styles.compRow}>
                    <View style={styles.compRowLabel}>
                        <View style={[styles.compDot, { backgroundColor: theme.colors.danger }]} />
                        <Text style={styles.compText}>Expenses</Text>
                    </View>
                    <Text style={[styles.compVal, { flex: 1 }]}>{fmt(data.current_month.expenses)}</Text>
                    <Text style={[styles.compVal, { flex: 1 }]}>{fmt(data.previous_month.expenses)}</Text>
                    <View style={{ flex: 0.7 }}>
                        <ChangeBadge value={data.expense_change} />
                    </View>
                </View>

                {/* Net Row */}
                <View style={[styles.compRow, { borderBottomWidth: 0 }]}>
                    <View style={styles.compRowLabel}>
                        <View style={[styles.compDot, { backgroundColor: theme.colors.info }]} />
                        <Text style={[styles.compText, { fontWeight: '700' }]}>Net</Text>
                    </View>
                    <Text style={[styles.compVal, { flex: 1, fontWeight: '700' }]}>{fmt(data.current_month.net)}</Text>
                    <Text style={[styles.compVal, { flex: 1, fontWeight: '700' }]}>{fmt(data.previous_month.net)}</Text>
                    <View style={{ flex: 0.7 }}>
                        <ChangeBadge value={data.net_change} />
                    </View>
                </View>
            </View>

            {/* ── Section: 6-Month Trend ── */}
            <Text style={styles.sectionTitle}>6-Month Trend</Text>
            <View style={styles.chartCard}>
                {data.monthly_history && data.monthly_history.length > 0 ? (
                    <TrendChart data={data.monthly_history} />
                ) : (
                    <Text style={styles.emptyText}>No historical data yet</Text>
                )}
            </View>

            {/* ── Section: Top Income Categories ── */}
            <Text style={styles.sectionTitle}>Top Income Categories</Text>
            <View style={styles.chartCard}>
                {data.top_income_categories && data.top_income_categories.length > 0 ? (
                    data.top_income_categories.map((cat, i) => {
                        const maxCatTotal = data.top_income_categories[0]?.total || 1;
                        const pct = (parseFloat(cat.total) / parseFloat(maxCatTotal)) * 100;
                        const colors = theme.colors.incomePalette;
                        const color = colors[i % colors.length];
                        return (
                            <View key={i} style={styles.catRow}>
                                <View style={styles.catInfo}>
                                    <View style={[styles.catDot, { backgroundColor: color }]} />
                                    <Text style={styles.catName}>{cat.name}</Text>
                                    <Text style={styles.catAmount}>{fmt(cat.total)}</Text>
                                </View>
                                <View style={styles.catBarBg}>
                                    <View style={[styles.catBarFill, { width: `${pct}%`, backgroundColor: color }]} />
                                </View>
                            </View>
                        );
                    })
                ) : (
                    <Text style={styles.emptyText}>No income data this month</Text>
                )}
            </View>

            {/* ── Section: Top Expense Categories ── */}
            <Text style={styles.sectionTitle}>Top Expense Categories</Text>
            <View style={styles.chartCard}>
                {data.top_categories && data.top_categories.length > 0 ? (
                    data.top_categories.map((cat, i) => {
                        const maxCatTotal = data.top_categories[0]?.total || 1;
                        const pct = (parseFloat(cat.total) / parseFloat(maxCatTotal)) * 100;
                        const colors = theme.colors.chartPalette;
                        const color = colors[i % colors.length];
                        return (
                            <View key={i} style={styles.catRow}>
                                <View style={styles.catInfo}>
                                    <View style={[styles.catDot, { backgroundColor: color }]} />
                                    <Text style={styles.catName}>{cat.name}</Text>
                                    <Text style={styles.catAmount}>{fmt(cat.total)}</Text>
                                </View>
                                <View style={styles.catBarBg}>
                                    <View style={[styles.catBarFill, { width: `${pct}%`, backgroundColor: color }]} />
                                </View>
                            </View>
                        );
                    })
                ) : (
                    <Text style={styles.emptyText}>No expense data this month</Text>
                )}
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

// ─── Trend Chart Styles ──────────────────────────────────────
const createTc = (theme) => StyleSheet.create({
    legendRow: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 12 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { fontSize: 12, color: theme.colors.textSecondary },
});

// ─── Main Styles ─────────────────────────────────────────────
const createStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.bgPrimary,
        padding: 16,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: theme.colors.textPrimary,
        marginBottom: 12,
        marginTop: 8,
    },

    // All-time cards
    rowCards: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
    },
    miniCard: {
        backgroundColor: theme.colors.bgCard,
        borderRadius: 14,
        padding: 16,
        ...theme.shadows.sm,
    },
    miniIconBg: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    miniLabel: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        fontWeight: '500',
        marginBottom: 4,
    },
    miniValue: {
        fontSize: 20,
        fontWeight: '800',
    },
    netCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.bgCard,
        borderRadius: 14,
        padding: 16,
        marginBottom: 24,
        ...theme.shadows.sm,
    },
    netValue: {
        fontSize: 22,
        fontWeight: '800',
    },

    // Comparison table
    comparisonCard: {
        backgroundColor: theme.colors.bgCard,
        borderRadius: 14,
        padding: 16,
        marginBottom: 24,
        ...theme.shadows.sm,
    },
    compHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.borderColor,
        marginBottom: 4,
    },
    compColLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.colors.textTertiary,
        textAlign: 'center',
        textTransform: 'uppercase',
    },
    compRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.bgTertiary,
    },
    compRowLabel: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    compDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    compText: {
        fontSize: 13,
        fontWeight: '500',
        color: theme.colors.textPrimary,
    },
    compVal: {
        fontSize: 12,
        color: theme.colors.textPrimary,
        textAlign: 'center',
    },
    changeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 12,
        gap: 2,
    },
    changeBadgeText: {
        fontSize: 10,
        fontWeight: '700',
    },

    // Chart card
    chartCard: {
        backgroundColor: theme.colors.bgCard,
        borderRadius: 14,
        padding: 16,
        marginBottom: 24,
        ...theme.shadows.sm,
    },

    // Top categories
    catRow: {
        marginBottom: 14,
    },
    catInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    catDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    catName: {
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    catAmount: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.textSecondary,
    },
    catBarBg: {
        height: 6,
        backgroundColor: theme.colors.bgTertiary,
        borderRadius: 3,
        overflow: 'hidden',
    },
    catBarFill: {
        height: '100%',
        borderRadius: 3,
    },

    emptyText: {
        textAlign: 'center',
        color: theme.colors.textTertiary,
        paddingVertical: 30,
        fontSize: 14,
    },
});
