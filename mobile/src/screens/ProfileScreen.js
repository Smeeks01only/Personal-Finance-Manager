import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import * as SecureStore from 'expo-secure-store';
import { 
    User, Shield, Lock, ShieldCheck, ChevronRight, 
    ArrowLeft, MoreHorizontal, Save, Calendar, ChevronDown 
} from 'lucide-react-native';
import { useCurrency } from '../context/CurrencyContext';

export default function ProfileScreen({ navigation }) {
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const { updateCurrency } = useCurrency();

    // Form State (Start empty to prevent auto-filling unknown data)
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [currency, setCurrency] = useState('USD');
    const [dob, setDob] = useState('');
    const [address, setAddress] = useState('');
    
    // UI State for DatePicker
    const [showDatePicker, setShowDatePicker] = useState(false);
    
    // Validation state
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('users/profile/');
                setProfile(res.data);
                if (res.data.first_name) setFirstName(res.data.first_name);
                if (res.data.last_name) setLastName(res.data.last_name);
                if (res.data.username) setUsername(res.data.username);
                if (res.data.email) setEmail(res.data.email);
                if (res.data.phone) setPhone(res.data.phone);
                if (res.data.currency) setCurrency(res.data.currency);
                if (res.data.dob) setDob(res.data.dob);
                if (res.data.address) setAddress(res.data.address);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleSave = async () => {
        // Validation
        const newErrors = {};
        if (!firstName || firstName.trim().length === 0) newErrors.firstName = 'First name is required';
        if (!lastName || lastName.trim().length === 0) newErrors.lastName = 'Last name is required';
        if (!username || username.trim().length < 3) newErrors.username = 'Username must be at least 3 characters';
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) newErrors.email = 'Valid email is required';
        if (phone && !/^\+?[\d\s\-\(\)]+$/.test(phone)) newErrors.phone = 'Invalid phone format';
        
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }
        setErrors({});
        
        setSaving(true);
        try {
            await api.put('users/profile/', { 
                username, 
                email, 
                first_name: firstName, 
                last_name: lastName,
                phone,
                currency,
                dob: dob || null,
                address
            });
            await SecureStore.setItemAsync('username', username);
            await updateCurrency();
            Alert.alert('Success', 'Profile updated successfully.');
        } catch (err) {
            Alert.alert('Error', 'Failed to update profile.');
        } finally {
            setSaving(false);
        }
    };

    const onChangeDate = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            // Format to YYYY-MM-DD for Django
            const formattedDate = selectedDate.toISOString().split('T')[0];
            setDob(formattedDate);
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.accentPrimary} />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            {/* Top Navigation */}
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                <ArrowLeft size={16} color={theme.colors.textSecondary} />
                <Text style={styles.backText}>Back to Dashboard</Text>
            </TouchableOpacity>

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTextContainer}>
                    <Text style={styles.title}>Your Profile</Text>
                    <Text style={styles.subtitle}>Manage your account and preferences</Text>
                </View>
                <TouchableOpacity style={styles.moreBtn}>
                    <MoreHorizontal size={20} color={theme.colors.textPrimary} />
                </TouchableOpacity>
            </View>

            {/* Personal Information Card */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.iconBoxBlue}>
                        <User size={18} color={theme.colors.accentPrimary} />
                    </View>
                    <Text style={styles.cardTitle}>Personal Information</Text>
                </View>

                {/* 2-Column Grid */}
                <View style={styles.row}>
                    <View style={styles.col}>
                        <Text style={styles.label}>First Name *</Text>
                        <TextInput style={[styles.input, errors.firstName && styles.inputError]} value={firstName} onChangeText={setFirstName} />
                        {errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}
                    </View>
                    <View style={styles.col}>
                        <Text style={styles.label}>Last Name *</Text>
                        <TextInput style={[styles.input, errors.lastName && styles.inputError]} value={lastName} onChangeText={setLastName} />
                        {errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={styles.col}>
                        <Text style={styles.label}>Username *</Text>
                        <TextInput style={[styles.input, errors.username && styles.inputError]} value={username} onChangeText={setUsername} autoCapitalize="none" />
                        {errors.username && <Text style={styles.errorText}>{errors.username}</Text>}
                    </View>
                    <View style={styles.col}>
                        <Text style={styles.label}>Email Address *</Text>
                        <TextInput style={[styles.input, errors.email && styles.inputError]} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
                        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={styles.col}>
                        <Text style={styles.label}>Phone Number</Text>
                        <TextInput style={[styles.input, errors.phone && styles.inputError]} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Optional" placeholderTextColor={theme.colors.textTertiary} />
                        {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
                    </View>
                    <View style={styles.col}>
                        <Text style={styles.label}>Date of Birth</Text>
                        <TouchableOpacity style={styles.inputWrapper} onPress={() => setShowDatePicker(true)}>
                            <View style={styles.inputNoMargin}>
                                <Text style={{ color: dob ? theme.colors.textPrimary : theme.colors.textTertiary }}>
                                    {dob || 'Select Date'}
                                </Text>
                            </View>
                            <Calendar size={16} color={theme.colors.textSecondary} style={styles.inputIconRight} />
                        </TouchableOpacity>
                    </View>
                </View>

                {showDatePicker && (
                    <DateTimePicker
                        value={dob ? new Date(dob) : new Date(2000, 0, 1)}
                        mode="date"
                        display="default"
                        onChange={onChangeDate}
                        maximumDate={new Date()}
                    />
                )}

                <Text style={styles.label}>Currency</Text>
                <View style={styles.pickerWrapper}>
                    <Picker
                        selectedValue={currency || 'USD'}
                        onValueChange={(itemValue) => setCurrency(itemValue)}
                        style={styles.picker}
                        mode="dropdown"
                    >
                        <Picker.Item label="USD" value="USD" />
                        <Picker.Item label="EUR" value="EUR" />
                        <Picker.Item label="GBP" value="GBP" />
                        <Picker.Item label="JPY" value="JPY" />
                        <Picker.Item label="CAD" value="CAD" />
                        <Picker.Item label="AUD" value="AUD" />
                    </Picker>
                </View>

                <Text style={styles.label}>Address</Text>
                <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="Optional" placeholderTextColor={theme.colors.textTertiary} />

                <TouchableOpacity style={styles.btnPrimary} onPress={handleSave} disabled={saving}>
                    {saving ? (
                        <ActivityIndicator color={theme.colors.textOnAccent} />
                    ) : (
                        <>
                            <Save size={16} color={theme.colors.textOnAccent} />
                            <Text style={styles.btnPrimaryText}>Save Changes</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* Security Settings Card */}
            <View style={[styles.card, { marginTop: 20 }]}>
                <View style={styles.cardHeader}>
                    <View style={styles.iconBoxGreen}>
                        <Shield size={18} color={theme.colors.success} />
                    </View>
                    <Text style={styles.cardTitle}>Security Settings</Text>
                </View>
                <Text style={styles.securityText}>
                    Your account is protected by industry-standard encryption. We recommend changing your password every 90 days.
                </Text>

                {/* Change Password Row (Bordered) */}
                <TouchableOpacity style={styles.actionRowBordered}>
                    <Lock size={18} color={theme.colors.textPrimary} />
                    <Text style={styles.actionRowText}>Change Password</Text>
                    <ChevronRight size={18} color={theme.colors.textSecondary} />
                </TouchableOpacity>

                {/* Two-Factor Auth Row (Borderless) */}
                <TouchableOpacity style={styles.actionRow}>
                    <ShieldCheck size={18} color={theme.colors.success} />
                    <Text style={styles.actionRowText}>Two-Factor Authentication</Text>
                    <View style={styles.badgeSuccess}>
                        <Text style={styles.badgeSuccessText}>Enabled</Text>
                    </View>
                    <ChevronRight size={18} color={theme.colors.textSecondary} />
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const createStyles = (theme) => StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.bgPrimary, padding: 20 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    
    backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 24, marginTop: 10 },
    backText: { color: theme.colors.textSecondary, fontSize: 14, fontWeight: '500' },
    
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
    headerTextContainer: { flex: 1 },
    title: { fontSize: 28, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 4 },
    subtitle: { fontSize: 14, color: theme.colors.textSecondary },
    moreBtn: { padding: 8, backgroundColor: theme.colors.bgCard, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.borderColor },
    
    card: { backgroundColor: theme.colors.bgCard, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.colors.bgTertiary },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
    iconBoxBlue: { width: 36, height: 36, borderRadius: 10, backgroundColor: theme.colors.infoBg, justifyContent: 'center', alignItems: 'center' },
    iconBoxGreen: { width: 36, height: 36, borderRadius: 10, backgroundColor: theme.colors.successBg, justifyContent: 'center', alignItems: 'center' },
    cardTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
    
    row: { flexDirection: 'row', gap: 12 },
    col: { flex: 1 },
    
    label: { fontSize: 11, fontWeight: '600', color: theme.colors.textSecondary, marginBottom: 6, paddingLeft: 2 },
    input: { backgroundColor: theme.colors.bgCard, borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: 8, paddingHorizontal: 12, height: 48, marginBottom: 16, color: theme.colors.textPrimary, fontSize: 14 },
    inputError: { borderColor: theme.colors.danger },
    errorText: { color: theme.colors.danger, fontSize: 10, marginTop: -12, marginBottom: 16, paddingLeft: 4 },
    
    inputWrapper: { position: 'relative', marginBottom: 16 },
    inputNoMargin: { backgroundColor: theme.colors.bgCard, borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: 8, paddingHorizontal: 12, paddingRight: 40, height: 48, justifyContent: 'center' },
    inputIconRight: { position: 'absolute', right: 12, top: 16 },
    
    pickerWrapper: { backgroundColor: theme.colors.bgCard, borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: 8, marginBottom: 16, justifyContent: 'center' },
    picker: { height: 56, color: theme.colors.textPrimary, marginLeft: Platform.OS === 'android' ? 0 : 0, paddingLeft: 10 },
    
    btnPrimary: { backgroundColor: theme.colors.accentPrimary, padding: 14, borderRadius: 8, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 4 },
    btnPrimaryText: { color: theme.colors.textOnAccent, fontWeight: '600', fontSize: 14 },
    
    securityText: { color: theme.colors.textSecondary, fontSize: 13, lineHeight: 20, marginBottom: 24 },
    
    actionRowBordered: { flexDirection: 'row', alignItems: 'center', padding: 16, borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: 10, marginBottom: 16 },
    actionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4 },
    actionRowText: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '500', color: theme.colors.textPrimary },
    
    badgeSuccess: { backgroundColor: theme.colors.successBg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginRight: 8 },
    badgeSuccessText: { color: theme.colors.success, fontSize: 11, fontWeight: '600' }
});
