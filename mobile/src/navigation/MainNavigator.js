import React, { useContext, useState, useEffect, useMemo } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { PieChart, List, DollarSign, Target, User, LogOut, BarChart2, Sun, Moon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import * as SecureStore from 'expo-secure-store';

import DashboardScreen from '../screens/DashboardScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import GoalsScreen from '../screens/GoalsScreen';
import BudgetsScreen from '../screens/BudgetsScreen';
import AnalysisScreen from '../screens/AnalysisScreen';

const Tab = createBottomTabNavigator();

function CustomHeader({ navigation }) {
    const { logout } = useContext(AuthContext);
    const { theme, isDark, toggleTheme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const [displayName, setDisplayName] = useState('');
    const insets = useSafeAreaInsets();

    useEffect(() => {
        const fetchName = async () => {
            const raw = await SecureStore.getItemAsync('username');
            if (raw) {
                setDisplayName(raw.charAt(0).toUpperCase() + raw.slice(1));
            } else {
                setDisplayName('Boss');
            }
        };
        fetchName();
    }, []);

    const handleLogout = () => {
        Alert.alert('Confirm Logout', 'Are you sure you want to exit?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: logout }
        ]);
    };

    return (
        <View style={[styles.header, { paddingTop: insets.top, height: 70 + insets.top }]}>
            <View>
                <Text style={styles.headerTitle}>Hi {displayName} </Text>
            </View>
            <View style={styles.headerActions}>
                <TouchableOpacity onPress={toggleTheme} style={styles.iconBtn} accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
                    {isDark ? <Sun size={20} color={theme.colors.textSecondary} /> : <Moon size={20} color={theme.colors.textSecondary} />}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.iconBtn}>
                    <User size={20} color={theme.colors.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleLogout} style={styles.iconBtn}>
                    <LogOut size={20} color={theme.colors.danger} />
                </TouchableOpacity>
            </View>
        </View>
    );
}

export default function MainNavigator() {
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();
    return (
        <Tab.Navigator
            screenOptions={({ route, navigation }) => ({
                header: () => <CustomHeader navigation={navigation} />,
                tabBarActiveTintColor: theme.colors.accentPrimary,
                tabBarInactiveTintColor: theme.colors.textSecondary,
                tabBarActiveBackgroundColor: 'transparent',
                tabBarStyle: {
                    backgroundColor: theme.colors.bgSecondary,
                    borderTopColor: theme.colors.borderColor,
                    height: 60 + (insets.bottom || 0),
                    paddingBottom: (insets.bottom || 0) + 8,
                    paddingTop: 8,
                },
                tabBarIcon: ({ color, size }) => {
                    if (route.name === 'Dashboard') return <PieChart size={size} color={color} />;
                    if (route.name === 'Analysis') return <BarChart2 size={size} color={color} />;
                    if (route.name === 'Transactions') return <List size={size} color={color} />;
                    if (route.name === 'Budgets') return <DollarSign size={size} color={color} />;
                    if (route.name === 'Goals') return <Target size={size} color={color} />;
                    if (route.name === 'Profile') return <User size={size} color={color} />;
                    return null;
                }
            })}
        >
            <Tab.Screen name="Dashboard" component={DashboardScreen} />
            <Tab.Screen name="Analysis" component={AnalysisScreen} />
            <Tab.Screen name="Transactions" component={TransactionsScreen} />
            <Tab.Screen name="Budgets" component={BudgetsScreen} />
            <Tab.Screen name="Goals" component={GoalsScreen} />
        </Tab.Navigator>
    );
}

const createStyles = (theme) => StyleSheet.create({
    header: {
        backgroundColor: theme.colors.bgSecondary,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.borderColor,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    headerTitle: {
        fontSize: 21,
        fontWeight: '800',
        color: theme.colors.textPrimary,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    iconBtn: {
        padding: 8,
    }
});
