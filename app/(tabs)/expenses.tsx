import { supabase } from '@/services/supabase';
import { MoneyData } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { formatUserDisplayName, getSessionUser } from '../../services/auth';

function formatAmount(amount: number): string {
    return new Intl.NumberFormat('th-TH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

function todayThai(): string {
    return 'วันที่ ' + new Date().toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

export default function Expenses() {
    const [descriptions, setDescriptions] = useState('');
    const [amount, setAmount] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalExpense, setTotalExpense] = useState(0);
    const [displayName, setDisplayName] = useState('ผู้ใช้งาน');

    async function fetchSummary(userId: number) {
        const { data } = await supabase.from('money_tb').select('type, amount').eq('username_id', userId);
        if (!data) return;
        const list = data as Pick<MoneyData, 'type' | 'amount'>[];
        setTotalIncome(list.filter(t => t.type === 1).reduce((s, t) => s + t.amount, 0));
        setTotalExpense(list.filter(t => t.type === 0).reduce((s, t) => s + t.amount, 0));
    }

    useFocusEffect(useCallback(() => {
        let isActive = true;

        async function loadSummary() {
            const user = await getSessionUser();
            if (!user) {
                router.replace('/login');
                return;
            }

            if (!isActive) {
                return;
            }

            setDisplayName(formatUserDisplayName(user));
            await fetchSummary(user.id);
        }

        loadSummary();

        return () => {
            isActive = false;
        };
    }, []));

    const handleSave = async () => {
        const user = await getSessionUser();
        if (!user) {
            router.replace('/login');
            return;
        }

        if (!descriptions.trim() || !amount.trim()) {
            Alert.alert('กรุณากรอกข้อมูลให้ครบถ้วน', 'โปรดกรอกรายการและจำนวนเงินก่อนบันทึก');
            return;
        }
        const amountNum = parseFloat(amount);
        if (isNaN(amountNum) || amountNum <= 0) {
            Alert.alert('จำนวนเงินไม่ถูกต้อง', 'กรุณากรอกจำนวนเงินที่ถูกต้อง');
            return;
        }
        setIsSaving(true);
        const { error } = await supabase.from('money_tb').insert({
            type: 0,
            amount: Math.round(amountNum),
            descriptions: descriptions.trim(),
            spent_on: new Date().toISOString(),
            username_id: user.id,
        });
        setIsSaving(false);
        if (error) {
            console.error('Error saving expense:', error);
            Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ โปรดลองอีกครั้ง');
        } else {
            Alert.alert('บันทึกสำเร็จ', 'บันทึกรายการเงินออกเรียบร้อยแล้ว');
            setDescriptions('');
            setAmount('');
            fetchSummary(user.id);
        }
    };

    const balance = totalIncome - totalExpense;

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView style={{ flex: 1, backgroundColor: '#f9fafb' }} keyboardShouldPersistTaps="handled">
                {/* Balance Card */}
                <View style={{
                    backgroundColor: '#4ec1a0',
                    paddingTop: 56,
                    paddingBottom: 24,
                    paddingHorizontal: 20,
                    borderBottomLeftRadius: 25,
                    borderBottomRightRadius: 25,
                }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                        <Text style={{ fontFamily: 'Kanit_600SemiBold', fontSize: 18, color: 'white' }}>
                            {displayName}
                        </Text>
                        <Image
                            source={require('../../assets/images/icon.png')}
                            style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: 'white' }}
                        />
                    </View>
                    <View style={{
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: -75,
                        padding: 20,
                        backgroundColor: "#249b7a",
                        borderRadius: 25,
                    }}>
                        <Text style={{ fontFamily: 'Kanit_400Regular', fontSize: 14, color: 'rgba(255,255,255,0.85)', textAlign: 'center' }}>
                            ยอดเงินคงเหลือ
                        </Text>
                        <Text style={{ fontFamily: 'Kanit_700Bold', fontSize: 36, color: 'white', textAlign: 'center', marginBottom: 20 }}>
                            {formatAmount(balance)}
                        </Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <View>
                                    <View style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        paddingVertical: 4,
                                        gap: 6
                                    }}>
                                        <Ionicons name="arrow-down-circle" size={20} color="rgba(255,255,255,0.9)" />
                                        <Text style={{ fontFamily: 'Kanit_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.8)' }}>
                                            ยอดเงินเข้ารวม
                                        </Text>
                                    </View>
                                    <Text style={{ fontFamily: 'Kanit_600SemiBold', fontSize: 20, color: 'white' }}>
                                        {formatAmount(totalIncome)}
                                    </Text>
                                </View>
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <View style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'flex-end',
                                        paddingVertical: 4,
                                        gap: 6
                                    }}>
                                        <Text style={{ fontFamily: 'Kanit_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.8)' }}>
                                            ยอดเงินออกรวม
                                        </Text>
                                        <Ionicons name="arrow-up-circle" size={20} color="rgba(255,255,255,0.9)" />
                                    </View>
                                    <Text style={{ fontFamily: 'Kanit_600SemiBold', fontSize: 20, color: 'white' }}>
                                        {formatAmount(totalExpense)}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Form */}
                <View style={{ paddingHorizontal: 20, paddingTop: 75 }}>
                    <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 16, color: '#374151', textAlign: 'center', marginBottom: 4 }}>
                        {todayThai()}
                    </Text>
                    <Text style={{ fontFamily: 'Kanit_600SemiBold', fontSize: 18, color: '#1f2937', textAlign: 'center', marginBottom: 20 }}>
                        เงินออก
                    </Text>

                    <View style={{ marginBottom: 16 }}>
                        <Text style={{ fontFamily: 'Kanit_400Regular', fontSize: 13, color: '#6b7280', marginBottom: 6 }}>
                            รายการเงินออก
                        </Text>
                        <TextInput
                            value={descriptions}
                            onChangeText={setDescriptions}
                            placeholder="กรอกรายการ เช่น ค่าอาหาร, ค่ารถ ฯลฯ"
                            placeholderTextColor="#9ca3af"
                            style={{
                                borderWidth: 1,
                                borderColor: '#d1d5db',
                                borderRadius: 8,
                                paddingHorizontal: 14,
                                paddingVertical: 12,
                                fontFamily: 'Kanit_400Regular',
                                fontSize: 15,
                                color: '#1f2937',
                                backgroundColor: 'white',
                            }}
                        />
                    </View>

                    <View style={{ marginBottom: 28 }}>
                        <Text style={{ fontFamily: 'Kanit_400Regular', fontSize: 13, color: '#6b7280', marginBottom: 6 }}>
                            จำนวนเงินออก
                        </Text>
                        <TextInput
                            value={amount}
                            onChangeText={setAmount}
                            placeholder="0.00"
                            placeholderTextColor="#9ca3af"
                            keyboardType="decimal-pad"
                            style={{
                                borderWidth: 1,
                                borderColor: '#d1d5db',
                                borderRadius: 8,
                                paddingHorizontal: 14,
                                paddingVertical: 12,
                                fontFamily: 'Kanit_400Regular',
                                fontSize: 15,
                                color: '#1f2937',
                                backgroundColor: 'white',
                            }}
                        />
                    </View>

                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={isSaving}
                        style={{
                            backgroundColor: isSaving ? '#9ca3af' : '#4ec1a0',
                            paddingVertical: 16,
                            borderRadius: 45,
                            alignItems: 'center',
                            shadowColor: '#259172',
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.3,
                            shadowRadius: 5,
                            elevation: 4,
                            marginBottom: 40,
                        }}
                    >
                        <Text style={{ fontFamily: 'Kanit_600SemiBold', fontSize: 16, color: 'white' }}>
                            {isSaving ? 'กำลังบันทึก...' : 'บันทึกเงินออก'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}