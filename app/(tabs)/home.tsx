import { supabase } from '@/services/supabase';
import { MoneyData } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { clearSessionUser, formatUserDisplayName, getSessionUser } from '../../services/auth';

function formatAmount(amount: number): string {
    return new Intl.NumberFormat('th-TH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

export default function Home() {
    const [transactions, setTransactions] = useState<MoneyData[]>([]);
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalExpense, setTotalExpense] = useState(0);
    const [displayName, setDisplayName] = useState('ผู้ใช้งาน');

    async function fetchTransactions(userId: number) {
        const { data, error } = await supabase
            .from('money_tb')
            .select('*')
            .eq('username_id', userId)
            .order('spent_on', { ascending: false });
        if (error) {
            console.error('Error fetching transactions:', error);
            return;
        }
        const list = (data as MoneyData[]) ?? [];
        setTransactions(list);
        const income = list.filter(t => t.type === 1).reduce((s, t) => s + t.amount, 0);
        const expense = list.filter(t => t.type === 0).reduce((s, t) => s + t.amount, 0);
        setTotalIncome(income);
        setTotalExpense(expense);
    }

    useFocusEffect(
        useCallback(() => {
            let isActive = true;

            async function loadUserTransactions() {
                const user = await getSessionUser();
                if (!user) {
                    router.replace('/login');
                    return;
                }

                if (!isActive) {
                    return;
                }

                setDisplayName(formatUserDisplayName(user));
                await fetchTransactions(user.id);
            }

            loadUserTransactions();

            return () => {
                isActive = false;
            };
        }, [])
    );

    function handleLogout() {
        Alert.alert('ออกจากระบบ', 'ต้องการออกจากระบบใช่หรือไม่?', [
            { text: 'ยกเลิก', style: 'cancel' },
            {
                text: 'ออกจากระบบ',
                style: 'destructive',
                onPress: async () => {
                    await clearSessionUser();
                    router.replace('/welcome');
                },
            },
        ]);
    }

    const renderItem = ({ item }: { item: MoneyData }) => {
        const isIncome = item.type === 1;
        return (
            <TouchableOpacity
                onPress={() => router.push(`/${item.id}`)}
                activeOpacity={0.8}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    borderBottomWidth: 1,
                    borderBottomColor: '#f0f0f0',
                }}
            >
                <View style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: isIncome ? '#22c55e' : '#ef4444',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 12,
                }}>
                    <Ionicons
                        name={isIncome ? 'arrow-down' : 'arrow-up'}
                        size={18}
                        color="white"
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 15, color: '#1f2937' }}>
                        {item.descriptions || '-'}
                    </Text>
                    <Text style={{ fontFamily: 'Kanit_400Regular', fontSize: 12, color: '#9ca3af' }}>
                        {formatDate(item.spent_on)}
                    </Text>
                </View>
                <Text style={{
                    fontFamily: 'Kanit_600SemiBold',
                    fontSize: 15,
                    color: isIncome ? '#22c55e' : '#ef4444',
                    marginRight: 10,
                }}>
                    {formatAmount(item.amount)}
                </Text>
                <Ionicons name="create-outline" size={18} color="#9ca3af" />
            </TouchableOpacity>
        );
    };

    const balance = totalIncome - totalExpense;

    return (
        <View style={{ flex: 1, backgroundColor: '#f9fafb' }}>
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
                    <Text style={{ fontFamily: 'Kanit_600SemiBold', fontSize: 18, color: 'white', flex: 1 }}>
                        {displayName}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <TouchableOpacity onPress={handleLogout} style={{ padding: 6 }}>
                            <Ionicons name="log-out-outline" size={22} color="white" />
                        </TouchableOpacity>
                        <Image
                            source={require('../../assets/images/icon.png')}
                            style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: 'white' }}
                        />
                    </View>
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

            {/* Transaction List */}
            <View style={{ flex: 1, backgroundColor: 'white', marginTop: 75, borderRadius: 16, overflow: 'hidden' }}>
                <Text style={{
                    fontFamily: 'Kanit_600SemiBold',
                    fontSize: 16,
                    color: '#1f2937',
                    textAlign: 'center',
                    paddingVertical: 14,
                    borderBottomWidth: 1,
                    borderBottomColor: '#f0f0f0',
                }}>
                    เงินเข้า/เงินออก
                </Text>
                <FlatList
                    data={transactions}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderItem}
                    ListEmptyComponent={
                        <Text style={{ fontFamily: 'Kanit_400Regular', textAlign: 'center', color: '#9ca3af', marginTop: 40 }}>
                            ยังไม่มีรายการ
                        </Text>
                    }
                />
            </View>
        </View>
    );
}