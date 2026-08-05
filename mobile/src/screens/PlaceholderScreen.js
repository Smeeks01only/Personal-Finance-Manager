import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../theme';

export default function PlaceholderScreen({ route }) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{route.name} Screen</Text>
            <Text style={styles.subtitle}>Coming in a later phase.</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.bgPrimary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
    },
    subtitle: {
        color: theme.colors.textSecondary,
        marginTop: 8,
    }
});
