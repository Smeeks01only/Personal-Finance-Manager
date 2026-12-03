import React, { useContext, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function MainScreenPlaceholder() {
    const { logout } = useContext(AuthContext);
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Welcome to FinanceHub Mobile!</Text>
            <Text style={styles.subtitle}>Phase 2 will build out this dashboard.</Text>
            
            <TouchableOpacity style={styles.btnPrimary} onPress={logout}>
                <Text style={styles.btnText}>Log Out</Text>
            </TouchableOpacity>
        </View>
    );
}

const createStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.bgPrimary,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginBottom: 24,
    },
    btnPrimary: {
        backgroundColor: theme.colors.danger,
        borderRadius: theme.radius.md,
        padding: 14,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    btnText: {
        color: theme.colors.textOnAccent,
        fontWeight: '600',
        fontSize: 14,
    },
});
