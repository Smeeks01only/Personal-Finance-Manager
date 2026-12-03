import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, TextInput, Alert, RefreshControl } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { Edit2, Trash2, Plus, X } from 'lucide-react-native';
import { useCurrency } from '../context/CurrencyContext';

export default function TransactionsScreen({ route }) {
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const { formatCurrency, convertToBase, convertFromBase } = useCurrency();
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState(route?.params?.filter || 'All');

    useEffect(() => {
        if (route?.params?.filter) {
            setFilter(route.params.filter);
        }
    }, [route?.params?.filter]);
    
    // Modal state
    const [modalVisible, setModalVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    
    // Form state
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [date, setDate] = useState('');
    
    // Category Modal state
    const [catModalVisible, setCatModalVisible] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [newCatIsExpense, setNewCatIsExpense] = useState(true);

    const fetchData = async () => {
        try {
            const [transRes, catRes] = await Promise.all([
                api.get('finance/transactions/'),
                api.get('finance/categories/')
            ]);
            setTransactions(transRes.data);
            setCategories(catRes.data);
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
        setAmount('');
        setDescription('');
        setDate(new Date().toISOString().split('T')[0]);
        // Set category to the first one, or leave empty if none
        setCategoryId(categories.length > 0 ? categories[0].id.toString() : '');
        setModalVisible(true);
    };

    const openEdit = (t) => {
        setIsEditing(true);
        setCurrentId(t.id);
        setAmount(convertFromBase(t.amount).toString());
        setDescription(t.description);
        setDate(t.date);
        setCategoryId(t.category.toString());
        setModalVisible(true);
    };

    const handleDelete = (id) => {
        Alert.alert('Confirm', 'Delete this transaction?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: async () => {
                try {
                    await api.delete(`finance/transactions/${id}/`);
                    fetchData();
                } catch (e) {
                    Alert.alert('Error', 'Could not delete.');
                }
            }}
        ]);
    };

    const handleSave = async () => {
        const payload = {
            amount: convertToBase(amount),
            description,
            date,
            category: parseInt(categoryId)
        };
        try {
            if (isEditing) {
                await api.put(`finance/transactions/${currentId}/`, payload);
            } else {
                await api.post('finance/transactions/', payload);
            }
            setModalVisible(false);
            fetchData();
        } catch (e) {
            Alert.alert('Error', 'Failed to save transaction.');
        }
    };

    const handleAddCategory = async () => {
        if (!newCatName.trim()) return;
        try {
            const payload = {
                name: newCatName,
                color: theme.colors.accentPrimary,
                is_expense: newCatIsExpense
            };
            const res = await api.post('finance/categories/', payload);
            const catRes = await api.get('finance/categories/');
            setCategories(catRes.data);
            setCategoryId(res.data.id.toString());
            setCatModalVisible(false);
            setNewCatName('');
        } catch (e) {
            Alert.alert('Error', 'Failed to create category.');
        }
    };

    const renderItem = ({ item }) => {
        const cat = categories.find(c => c.id === item.category);
        const isExpense = cat ? cat.is_expense : true;
        const color = isExpense ? theme.colors.danger : theme.colors.success;
        
        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.date}>{item.date}</Text>
                    <View style={styles.actions}>
                        <TouchableOpacity onPress={() => openEdit(item)} style={styles.iconBtn}>
                            <Edit2 size={16} color={theme.colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn}>
                            <Trash2 size={16} color={theme.colors.danger} />
                        </TouchableOpacity>
                    </View>
                </View>
                <Text style={styles.description}>{item.description}</Text>
                <View style={styles.cardFooter}>
                    <Text style={styles.category}>{cat ? cat.name : 'Unknown'}</Text>
                    <Text style={[styles.amount, { color }]}>
                        {isExpense ? '-' : '+'}{formatCurrency(item.amount)}
                    </Text>
                </View>
            </View>
        );
    };

    const filteredTransactions = transactions.filter(t => {
        if (filter === 'All') return true;
        const cat = categories.find(c => c.id === t.category);
        const isExpense = cat ? cat.is_expense : true;
        if (filter === 'Income') return !isExpense;
        if (filter === 'Expenses') return isExpense;
        return true;
    });

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Transactions</Text>
                <TouchableOpacity onPress={openCreate} style={styles.btnPrimary}>
                    <Plus size={16} color={theme.colors.textOnAccent} />
                    <Text style={styles.btnPrimaryText}> Add</Text>
                </TouchableOpacity>
            </View>

            {/* Filter Segmented Control */}
            <View style={styles.filterContainer}>
                {['All', 'Income', 'Expenses'].map(f => (
                    <TouchableOpacity 
                        key={f} 
                        style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
                        onPress={() => setFilter(f)}
                    >
                        <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
                    </TouchableOpacity>
                ))}
            </View>
            
            <FlatList
                data={filteredTransactions}
                keyExtractor={item => item.id.toString()}
                renderItem={renderItem}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                contentContainerStyle={{ paddingBottom: 40 }}
                ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 20, color: theme.colors.textSecondary}}>No transactions found.</Text>}
            />

            <Modal visible={modalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{isEditing ? 'Edit' : 'Add'} Transaction</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <X size={24} color={theme.colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                        
                        <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
                        <TextInput style={styles.input} value={date} onChangeText={setDate} />
                        
                        <Text style={styles.label}>Description</Text>
                        <TextInput style={styles.input} value={description} onChangeText={setDescription} />
                        
                        <Text style={styles.label}>Amount</Text>
                        <TextInput style={styles.input} value={amount} onChangeText={setAmount} keyboardType="numeric" />
                        
                        <Text style={styles.label}>Category</Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={categoryId}
                                onValueChange={(val) => {
                                    if (val === 'new') {
                                        setCatModalVisible(true);
                                    } else {
                                        setCategoryId(val);
                                    }
                                }}
                            >
                                {categories.map(c => (
                                    <Picker.Item key={c.id} label={c.name} value={c.id.toString()} />
                                ))}
                                <Picker.Item label="+ Add New Category" value="new" color={theme.colors.accentPrimary} />
                            </Picker>
                        </View>

                        <TouchableOpacity style={[styles.btnPrimary, {width: '100%', justifyContent: 'center', padding: 14}]} onPress={handleSave}>
                            <Text style={styles.btnPrimaryText}>Save Transaction</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Create Category Modal */}
            <Modal visible={catModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>New Category</Text>
                            <TouchableOpacity onPress={() => setCatModalVisible(false)}>
                                <X size={24} color={theme.colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                        
                        <Text style={styles.label}>Category Name</Text>
                        <TextInput style={styles.input} value={newCatName} onChangeText={setNewCatName} placeholder="e.g. Groceries" />
                        
                        <Text style={styles.label}>Type</Text>
                        <View style={styles.typeToggleContainer}>
                            <TouchableOpacity 
                                style={[styles.typeToggleBtn, newCatIsExpense && styles.typeToggleActiveExp]}
                                onPress={() => setNewCatIsExpense(true)}
                            >
                                <Text style={[styles.typeToggleText, newCatIsExpense && {color: theme.colors.textOnAccent}]}>Expense</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.typeToggleBtn, !newCatIsExpense && styles.typeToggleActiveInc]}
                                onPress={() => setNewCatIsExpense(false)}
                            >
                                <Text style={[styles.typeToggleText, !newCatIsExpense && {color: theme.colors.textOnAccent}]}>Income</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity style={[styles.btnPrimary, {width: '100%', justifyContent: 'center', padding: 14}]} onPress={handleAddCategory}>
                            <Text style={styles.btnPrimaryText}>Create Category</Text>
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
    
    filterContainer: { flexDirection: 'row', backgroundColor: theme.colors.bgCard, borderRadius: theme.radius.md, padding: 4, marginBottom: 16, ...theme.shadows.sm },
    filterBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: theme.radius.sm },
    filterBtnActive: { backgroundColor: theme.colors.bgTertiary },
    filterText: { fontSize: 13, color: theme.colors.textSecondary, fontWeight: '500' },
    filterTextActive: { color: theme.colors.textPrimary, fontWeight: '600' },
    
    card: { backgroundColor: theme.colors.bgCard, padding: 16, borderRadius: theme.radius.md, marginBottom: 12, ...theme.shadows.sm },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    date: { fontSize: 12, color: theme.colors.textSecondary },
    actions: { flexDirection: 'row', gap: 8 },
    iconBtn: { padding: 4 },
    description: { fontSize: 16, color: theme.colors.textPrimary, marginBottom: 12, fontWeight: '500' },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    category: { fontSize: 12, color: theme.colors.textSecondary, backgroundColor: theme.colors.bgTertiary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: theme.radius.sm },
    amount: { fontSize: 16, fontWeight: 'bold' },
    
    // Modal
    modalOverlay: { flex: 1, backgroundColor: theme.colors.modalOverlay, justifyContent: 'flex-end' },
    modalContent: { backgroundColor: theme.colors.bgCard, borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg, padding: 24 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.textPrimary },
    label: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 4 },
    input: { backgroundColor: theme.colors.bgPrimary, borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: theme.radius.md, padding: 12, marginBottom: 16, color: theme.colors.textPrimary },
    pickerContainer: { borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: theme.radius.md, marginBottom: 24, backgroundColor: theme.colors.bgPrimary },
    typeToggleContainer: { flexDirection: 'row', gap: 12, marginBottom: 24 },
    typeToggleBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: theme.radius.md, borderWidth: 1, borderColor: theme.colors.borderColor },
    typeToggleActiveExp: { backgroundColor: theme.colors.danger, borderColor: theme.colors.danger },
    typeToggleActiveInc: { backgroundColor: theme.colors.success, borderColor: theme.colors.success },
    typeToggleText: { fontWeight: '600', color: theme.colors.textSecondary }
});
