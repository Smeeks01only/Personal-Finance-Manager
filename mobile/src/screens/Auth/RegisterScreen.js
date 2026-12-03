import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Wallet, Eye, EyeOff, Calendar, ChevronDown } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';

export default function RegisterScreen({ navigation }) {
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    
    // New Fields
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [currency, setCurrency] = useState('USD');
    const [dob, setDob] = useState('');
    const [address, setAddress] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!username || !password || !email || !firstName || !lastName) {
            Alert.alert('Error', 'Please fill in all required fields (*).');
            return;
        }
        setLoading(true);
        try {
            const payload = {
                username,
                email,
                password,
                first_name: firstName,
                last_name: lastName,
                phone,
                currency,
                dob: dob || null,
                address
            };
            await api.post('users/register/', payload);
            Alert.alert('Success', 'Account created successfully! Please login.', [
                { text: 'OK', onPress: () => navigation.navigate('Login') }
            ]);
        } catch (err) {
            const errorMsg = err.response?.data 
                ? Object.values(err.response.data).flat().join(', ')
                : 'Registration failed. Please try again.';
            Alert.alert('Error', errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const onChangeDate = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            const formattedDate = selectedDate.toISOString().split('T')[0];
            setDob(formattedDate);
        }
    };

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1, backgroundColor: theme.colors.bgPrimary }}
        >
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Wallet size={28} color="#fff" />
                    </View>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join FinanceHub today</Text>
                </View>

                <View style={styles.card}>
                    <View style={styles.row}>
                        <View style={styles.col}>
                            <Text style={styles.label}>First Name *</Text>
                            <TextInput 
                                style={styles.input}
                                value={firstName}
                                onChangeText={setFirstName}
                                placeholder="Required"
                                placeholderTextColor={theme.colors.textTertiary}
                            />
                        </View>
                        <View style={styles.col}>
                            <Text style={styles.label}>Last Name *</Text>
                            <TextInput 
                                style={styles.input}
                                value={lastName}
                                onChangeText={setLastName}
                                placeholder="Required"
                                placeholderTextColor={theme.colors.textTertiary}
                            />
                        </View>
                    </View>

                    <Text style={styles.label}>Email Address *</Text>
                    <TextInput 
                        style={styles.input}
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Enter your email"
                        placeholderTextColor={theme.colors.textTertiary}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />

                    <Text style={styles.label}>Username *</Text>
                    <TextInput 
                        style={styles.input}
                        value={username}
                        onChangeText={setUsername}
                        placeholder="Choose a username"
                        placeholderTextColor={theme.colors.textTertiary}
                        autoCapitalize="none"
                    />

                    <Text style={styles.label}>Password *</Text>
                    <View style={styles.passwordContainer}>
                        <TextInput 
                            style={[styles.input, { flex: 1, marginBottom: 0 }]}
                            value={password}
                            onChangeText={setPassword}
                            placeholder="Create a password"
                            placeholderTextColor={theme.colors.textTertiary}
                            secureTextEntry={!showPassword}
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                            {showPassword ? <EyeOff size={18} color={theme.colors.textSecondary} /> : <Eye size={18} color={theme.colors.textSecondary} />}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.row}>
                        <View style={styles.col}>
                            <Text style={styles.label}>Phone</Text>
                            <TextInput 
                                style={styles.input}
                                value={phone}
                                onChangeText={setPhone}
                                keyboardType="phone-pad"
                                placeholder="Optional"
                                placeholderTextColor={theme.colors.textTertiary}
                            />
                        </View>
                        <View style={styles.col}>
                            <Text style={styles.label}>Currency</Text>
                            <View style={styles.pickerWrapper}>
                                <Picker
                                    selectedValue={currency || 'USD'}
                                    onValueChange={(itemValue) => setCurrency(itemValue)}
                                    style={styles.picker}
                                >
                                    <Picker.Item label="USD ($)" value="USD" />
                                    <Picker.Item label="EUR (€)" value="EUR" />
                                    <Picker.Item label="GBP (£)" value="GBP" />
                                    <Picker.Item label="JPY (¥)" value="JPY" />
                                    <Picker.Item label="CAD ($)" value="CAD" />
                                    <Picker.Item label="AUD ($)" value="AUD" />
                                </Picker>
                            </View>
                        </View>
                    </View>

                    <Text style={styles.label}>Date of Birth</Text>
                    <TouchableOpacity style={styles.inputWrapper} onPress={() => setShowDatePicker(true)}>
                        <View style={styles.inputNoMargin}>
                            <Text style={{ color: dob ? theme.colors.textPrimary : theme.colors.textTertiary }}>
                                {dob || 'Select Date (Optional)'}
                            </Text>
                        </View>
                        <Calendar size={16} color={theme.colors.textSecondary} style={styles.inputIconRight} />
                    </TouchableOpacity>

                    {showDatePicker && (
                        <DateTimePicker
                            value={dob ? new Date(dob) : new Date(2000, 0, 1)}
                            mode="date"
                            display="default"
                            onChange={onChangeDate}
                            maximumDate={new Date()}
                        />
                    )}

                    <Text style={styles.label}>Address</Text>
                    <TextInput 
                        style={styles.input}
                        value={address}
                        onChangeText={setAddress}
                        placeholder="Optional"
                        placeholderTextColor={theme.colors.textTertiary}
                    />

                    <TouchableOpacity style={styles.btnPrimary} onPress={handleRegister} disabled={loading}>
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Sign Up</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.linkContainer}>
                        <Text style={styles.linkText}>Already have an account? <Text style={styles.linkAccent}>Sign in</Text></Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const createStyles = (theme) => StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: theme.colors.bgPrimary,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
        marginTop: 40,
    },
    logoContainer: {
        width: 56,
        height: 56,
        borderRadius: theme.radius.lg,
        backgroundColor: theme.colors.accentPrimary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
    card: {
        backgroundColor: theme.colors.bgCard,
        borderRadius: theme.radius.lg,
        padding: 24,
        ...theme.shadows.sm,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: theme.colors.textSecondary,
        marginBottom: 8,
    },
    input: {
        backgroundColor: theme.colors.bgPrimary,
        borderWidth: 1,
        borderColor: theme.colors.borderColor,
        borderRadius: theme.radius.md,
        padding: 12,
        fontSize: 14,
        color: theme.colors.textPrimary,
        marginBottom: 16,
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    eyeIcon: {
        position: 'absolute',
        right: 12,
    },
    btnPrimary: {
        backgroundColor: theme.colors.accentPrimary,
        borderRadius: theme.radius.md,
        padding: 14,
        alignItems: 'center',
        justifyContent: 'center',
        ...theme.shadows.sm,
    },
    btnText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    linkContainer: {
        marginTop: 24,
        alignItems: 'center',
    },
    linkText: {
        color: theme.colors.textSecondary,
        fontSize: 14,
    },
    linkAccent: {
        color: theme.colors.accentPrimary,
        fontWeight: '500',
    },
    row: { flexDirection: 'row', gap: 12 },
    col: { flex: 1 },
    inputWrapper: { position: 'relative', marginBottom: 16 },
    inputNoMargin: { backgroundColor: theme.colors.bgPrimary, borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: 8, padding: 12, paddingVertical: 10, paddingRight: 40, height: 44, justifyContent: 'center' },
    inputIconRight: { position: 'absolute', right: 12, top: 14 },
    pickerWrapper: { backgroundColor: theme.colors.bgPrimary, borderWidth: 1, borderColor: theme.colors.borderColor, borderRadius: 8, marginBottom: 16, height: 44, justifyContent: 'center', overflow: 'hidden' },
    picker: { height: 44, color: theme.colors.textPrimary }
});
