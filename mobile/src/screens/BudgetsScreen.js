import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, TextInput, Alert, RefreshControl } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { Plus, X, Edit2, Trash2 } from 'lucide-react-native';
import { useCurrency } from '../context/CurrencyContext';

export default function BudgetsScreen() {
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const { formatCurrency, convertToBase, convertFromBase } = useCurrency();
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    
    const [modalVisible, setModalVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    
    const [categoryId, setCategoryId] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [month, setMonth] = useState('');

    const fetchData = async () => {
        try {
            const [budRes, catRes] = await Promise.all([
                api.get('finance/budgets/'),
                api.get('finance/categories/')
            ]);
            setBudgets(budRes.data);
            setCategories(catRes.data.filter(c => c.is_expense));
        } catch (err) {
            console.error(err);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    const openCreate = () => {
        setIsEditing(false);
        setCurrentId(null);
        setTargetAmount('');
        const d = new Date();
        setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`);
        setCategoryId(categories.length > 0 ? categories[0].id.toString() : '');
        setModalVisible(true);
    };

    const openEdit = (b) => {
        setIsEditing(true);
        setCurrentId(b.id);
        setCategoryId(b.category.toString());
        setTargetAmount(convertFromBase(b.target_amount).toString());
        setMonth(b.month);
        setModalVisible(true);
    };

    const handleDelete = (id) => {
        Alert.alert('Confirm', 'Delete this budget?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: async () => {
                try {
                    await api.delete(`finance/budgets/${id}/`);
                    fetchData();
                } catch (e) {
                    Alert.alert('Error', 'Could not delete.');
                }
            }}
        ]);
    };

    const handleSave = async () => {
        const payload = {
            category: parseInt(categoryId),
            target_amount: convertToBase(targetAmount),
            month
        };
        try {
            if (isEditing) {
                await api.put(`finance/budgets/${currentId}/`, payload);
            } else {
                await api.post('finance/budgets/', payload);
            }
            setModalVisible(false);
            fetchData();
        } catch (e) {
            Alert.alert('Error', 'Failed to save budget.');
        }
    };

    const renderItem = ({ item }) => {
        const cat = categories.find(c => c.id === item.category);
        const spent = item.spent || 0; 
        const target = parseFloat(item.target_amount);
        const progress = Math.min((spent / target) * 100, 100) || 0;
        const color = progress >= 100 ? theme.colors.danger : theme.colors.accentPrimary;

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.name}>{cat ? cat.name : 'Unknown'}</Text>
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
                    {formatCurrency(spent)} spent of {formatCurrency(target)}
                </Text>

                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${progress}%`, backgroundColor: color }]} />
                </View>
                <View style={styles.footer}>
                    <Text style={styles.date}>{item.month.substring(0, 7)}</Text>
                    <Text style={[styles.percentage, { color }]}>{progress.toFixed(1)}%</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Monthly Budgets</Text>
                <TouchableOpacity onPress={openCreate} style={styles.btnPrimary}>
                    <Plus size={16} color={theme.colors.textOnAccent} />
                    <Text style={styles.btnPrimaryText}> Add</Text>
                </TouchableOpacity>
            </View>
            
            <FlatList
                data={budgets}
                keyExtractor={item => item.id.toString()}
                renderItem={renderItem}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                contentContainerStyle={{ paddingBottom: 40 }}
                ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 20, color: theme.colors.textSecondary}}>No budgets set.</Text>}
            />

            <Modal visible={modalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{isEditing ? 'Edit' : 'Add'} Budget</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <X size={24} color={theme.colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                        
                        <Text style={styles.label}>Category</Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={categoryId}
                                onValueChange={(val) => setCategoryId(val)}
                            >
                                {categories.map(c => (
                                    <Picker.Item key={c.id} label={c.name} value={c.id.toString()} />
                                ))}
                            </Picker>
                        </View>
                        
                        <Text style={styles.label}>Monthly Limit</Text>
                        <TextInput style={styles.input} value={targetAmount} onChangeText={setTargetAmount} keyboardType="numeric" />
                        
                        <Text style={styles.label}>Month (YYYY-MM-DD)</Text>
                        <TextInput style={styles.input} value={month} onChangeText={setMonth} />

                        <TouchableOpacity style={[styles.btnPrimary, {width: '100%', justifyContent: 'center', padding: 14, marginTop: 8}]} onPress={handleSave}>
                            <Text style={styles.btnPrimaryText}>Save Budget</Text>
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
    percentage: { fontSize: 12, fontWeight: 'bold' },
    
    // Modal
    modalOverlay: { flex: 1, backgroundColor: theme.colors.modalOverlay, justifyContent: 'flex-end' },
    modalContent: { backgroundColor: theme.colors.bgCard, borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg, padding: 24 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.textPrimary },
    label: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 4 },
    input: { backgroundColor: theme.colors.bgPrimary, borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: theme.radius.md, padding: 12, marginBottom: 16, color: theme.colors.textPrimary },
    pickerContainer: { borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: theme.radius.md, marginBottom: 24, backgroundColor: theme.colors.bgPrimary }
});
