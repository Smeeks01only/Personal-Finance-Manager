import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, TextInput, Alert, RefreshControl } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { Edit2, Trash2, Plus, X } from 'lucide-react-native';
import { useCurrency } from '../context/CurrencyContext';

export default function GoalsScreen() {
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const { formatCurrency, convertToBase, convertFromBase } = useCurrency();
    const [goals, setGoals] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    
    const [modalVisible, setModalVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    
    const [name, setName] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [currentAmount, setCurrentAmount] = useState('');
    const [targetDate, setTargetDate] = useState('');

    const fetchGoals = async () => {
        try {
            const res = await api.get('goals/goals/');
            setGoals(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchGoals();
        setRefreshing(false);
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchGoals();
        }, [])
    );

    const openCreate = () => {
        setIsEditing(false);
        setCurrentId(null);
        setName('');
        setTargetAmount('');
        setCurrentAmount('0');
        setTargetDate(new Date().toISOString().split('T')[0]);
        setModalVisible(true);
    };

    const openEdit = (g) => {
        setIsEditing(true);
        setCurrentId(g.id);
        setName(g.name);
        setTargetAmount(convertFromBase(g.target_amount).toString());
        setCurrentAmount(convertFromBase(g.current_amount).toString());
        setTargetDate(g.target_date);
        setModalVisible(true);
    };

    const handleDelete = (id) => {
        Alert.alert('Confirm', 'Delete this goal?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: async () => {
                try {
                    await api.delete(`goals/goals/${id}/`);
                    fetchGoals();
                } catch (e) {
                    Alert.alert('Error', 'Could not delete.');
                }
            }}
        ]);
    };

    const handleSave = async () => {
        const payload = {
            name,
            target_amount: convertToBase(targetAmount),
            current_amount: convertToBase(currentAmount),
            target_date: targetDate
        };
        try {
            if (isEditing) {
                await api.put(`goals/goals/${currentId}/`, payload);
            } else {
                await api.post('goals/goals/', payload);
            }
            setModalVisible(false);
            fetchGoals();
        } catch (e) {
            Alert.alert('Error', 'Failed to save goal.');
        }
    };

    const renderItem = ({ item }) => {
        const progress = Math.min((parseFloat(item.current_amount) / parseFloat(item.target_amount)) * 100, 100);
        
        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.name}>{item.name}</Text>
                    <View style={styles.actions}>
                        <TouchableOpacity onPress={() => openEdit(item)} style={styles.iconBtn}>
                            <Edit2 size={16} color={theme.colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn}>
                            <Trash2 size={16} color={theme.colors.danger} />
                        </TouchableOpacity>
                    </View>
                </View>
                
                <Text style={styles.amounts}>
                    {formatCurrency(item.current_amount)} / {formatCurrency(item.target_amount)}
                </Text>

                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
                </View>
                <View style={styles.footer}>
                    <Text style={styles.date}>Target: {item.target_date}</Text>
                    <Text style={styles.percentage}>{progress.toFixed(1)}%</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Savings Goals</Text>
                <TouchableOpacity onPress={openCreate} style={styles.btnPrimary}>
                    <Plus size={16} color={theme.colors.textOnAccent} />
                    <Text style={styles.btnPrimaryText}> Add</Text>
                </TouchableOpacity>
            </View>
            
            <FlatList
                data={goals}
                keyExtractor={item => item.id.toString()}
                renderItem={renderItem}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                contentContainerStyle={{ paddingBottom: 40 }}
                ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 20, color: theme.colors.textSecondary}}>No goals set yet.</Text>}
            />

            <Modal visible={modalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{isEditing ? 'Edit' : 'Add'} Goal</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <X size={24} color={theme.colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                        
                        <Text style={styles.label}>Goal Name</Text>
                        <TextInput style={styles.input} value={name} onChangeText={setName} />
                        
                        <Text style={styles.label}>Target Amount</Text>
                        <TextInput style={styles.input} value={targetAmount} onChangeText={setTargetAmount} keyboardType="numeric" />
                        
                        <Text style={styles.label}>Current Amount Saved</Text>
                        <TextInput style={styles.input} value={currentAmount} onChangeText={setCurrentAmount} keyboardType="numeric" />
                        
                        <Text style={styles.label}>Target Date (YYYY-MM-DD)</Text>
                        <TextInput style={styles.input} value={targetDate} onChangeText={setTargetDate} />

                        <TouchableOpacity style={[styles.btnPrimary, {width: '100%', justifyContent: 'center', padding: 14, marginTop: 8}]} onPress={handleSave}>
                            <Text style={styles.btnPrimaryText}>Save Goal</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const createStyles = (theme) => StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.bgPrimary, paddingHorizontal: 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 20 },
    title: { fontSize: 24, fontWeight: 'bold', color: theme.colors.textPrimary },
    btnPrimary: { flexDirection: 'row', backgroundColor: theme.colors.accentPrimary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: theme.radius.md, alignItems: 'center' },
    btnPrimaryText: { color: theme.colors.textOnAccent, fontWeight: '600' },
    card: { backgroundColor: theme.colors.bgCard, padding: 20, borderRadius: theme.radius.lg, marginBottom: 16, ...theme.shadows.sm },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    name: { fontSize: 18, fontWeight: 'bold', color: theme.colors.textPrimary },
    actions: { flexDirection: 'row', gap: 8 },
    iconBtn: { padding: 4 },
    amounts: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 12 },
    progressBarBg: { height: 8, backgroundColor: theme.colors.bgTertiary, borderRadius: theme.radius.full, overflow: 'hidden', marginBottom: 12 },
    progressBarFill: { height: '100%', backgroundColor: theme.colors.accentPrimary, borderRadius: theme.radius.full },
    footer: { flexDirection: 'row', justifyContent: 'space-between' },
    date: { fontSize: 12, color: theme.colors.textTertiary },
    percentage: { fontSize: 12, fontWeight: 'bold', color: theme.colors.accentPrimary },
    
    // Modal
    modalOverlay: { flex: 1, backgroundColor: theme.colors.modalOverlay, justifyContent: 'flex-end' },
    modalContent: { backgroundColor: theme.colors.bgCard, borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg, padding: 24 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.textPrimary },
    label: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 4 },
    input: { backgroundColor: theme.colors.bgPrimary, borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: theme.radius.md, padding: 12, marginBottom: 16, color: theme.colors.textPrimary }
});
