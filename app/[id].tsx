import { supabase } from '@/services/supabase';
import { MoneyData } from '@/types';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { getSessionUser } from '../services/auth';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function TransactionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [transaction, setTransaction] = useState<MoneyData | null>(null);
  const [amount, setAmount] = useState('');
  const [descriptions, setDescriptions] = useState('');
  const [btnStatus, setBtnStatus] = useState<'idle' | 'saving' | 'deleting'>('idle');

  async function fetchTransactionDetail(userId: number, transactionId: string) {
    const { data, error } = await supabase
      .from('money_tb')
      .select('*')
      .eq('username_id', userId)
      .eq('id', transactionId)
      .single();

    if (error) {
      console.error('Error fetching transaction detail:', error);
      Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลรายการได้');
      return;
    }

    const nextTransaction = data as MoneyData;
    setTransaction(nextTransaction);
    setAmount(nextTransaction.amount.toString());
    setDescriptions(nextTransaction.descriptions ?? '');
  }

  useEffect(() => {
    if (id) {
      async function loadTransaction() {
        const user = await getSessionUser();
        if (!user) {
          router.replace('/login');
          return;
        }

        fetchTransactionDetail(user.id, id);
      }

      loadTransaction();
    }
  }, [id]);

  async function handleSave() {
    if (!transaction) return;
    const user = await getSessionUser();
    if (!user) {
      router.replace('/login');
      return;
    }

    if (!descriptions.trim() || !amount.trim()) {
      Alert.alert('กรุณากรอกข้อมูลให้ครบถ้วน', 'โปรดกรอกรายการและจำนวนเงินก่อนบันทึก');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('จำนวนเงินไม่ถูกต้อง', 'กรุณากรอกจำนวนเงินที่ถูกต้อง');
      return;
    }

    setBtnStatus('saving');
    const { error } = await supabase
      .from('money_tb')
      .update({
        type: transaction.type,
        amount: Math.round(parsedAmount),
        descriptions: descriptions.trim(),
        spent_on: transaction.spent_on,
      })
      .eq('username_id', user.id)
      .eq('id', transaction.id);

    setBtnStatus('idle');
    if (error) {
      console.error('Error updating transaction:', error);
      Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ โปรดลองอีกครั้ง');
      return;
    }

    Alert.alert('บันทึกสำเร็จ', 'อัปเดตรายการเรียบร้อยแล้ว', [
      { text: 'ตกลง', onPress: () => router.back() },
    ]);
  }

  function handleDelete() {
    if (!transaction) return;

    Alert.alert('ยืนยันการลบ', 'คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้?', [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ลบ',
        style: 'destructive',
        onPress: async () => {
          const user = await getSessionUser();
          if (!user) {
            router.replace('/login');
            return;
          }

          setBtnStatus('deleting');
          const { error } = await supabase.from('money_tb').delete().eq('username_id', user.id).eq('id', transaction.id);
          setBtnStatus('idle');

          if (error) {
            console.error('Error deleting transaction:', error);
            Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถลบรายการได้ โปรดลองอีกครั้ง');
            return;
          }

          Alert.alert('ลบสำเร็จ', 'ลบรายการเรียบร้อยแล้ว', [
            { text: 'ตกลง', onPress: () => router.back() },
          ]);
        },
      },
    ]);
  }

  const isIncome = transaction?.type === 1;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: '#f9fafb' }}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 36 }}>
        <View
          style={{
            backgroundColor: '#4ec1a0',
            paddingTop: 56,
            paddingBottom: 28,
            paddingHorizontal: 20,
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 18 }}
          >
            <Ionicons name="chevron-back" size={24} color="white" />
            <Text style={{ color: 'white', fontFamily: 'Kanit_500Medium', fontSize: 16 }}>
              กลับ
            </Text>
          </TouchableOpacity>
          <Text style={{ color: 'white', fontFamily: 'Kanit_700Bold', fontSize: 24, marginBottom: 4 }}>
            แก้ไขรายการ
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.9)', fontFamily: 'Kanit_400Regular', fontSize: 14 }}>
            {transaction ? formatDate(transaction.spent_on) : 'กำลังโหลดข้อมูล...'}
          </Text>
        </View>

        <View
          style={{
            marginTop: 18,
            marginHorizontal: 16,
            backgroundColor: 'white',
            borderRadius: 24,
            padding: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.08,
            shadowRadius: 18,
            elevation: 4,
          }}
        >
          <View
            style={{
              alignSelf: 'flex-start',
              backgroundColor: isIncome ? '#dcfce7' : '#fee2e2',
              borderRadius: 999,
              paddingHorizontal: 14,
              paddingVertical: 8,
              marginBottom: 20,
            }}
          >
            <Text
              style={{
                color: isIncome ? '#15803d' : '#b91c1c',
                fontFamily: 'Kanit_600SemiBold',
                fontSize: 14,
              }}
            >
              {isIncome ? 'รายการเงินเข้า' : 'รายการเงินออก'}
            </Text>
          </View>

          <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 14, color: '#4b5563', marginBottom: 8 }}>
            รายการ
          </Text>
          <TextInput
            value={descriptions}
            onChangeText={setDescriptions}
            placeholder="กรอกรายละเอียดรายการ"
            placeholderTextColor="#9ca3af"
            style={{
              borderWidth: 1,
              borderColor: '#d1d5db',
              borderRadius: 14,
              paddingHorizontal: 14,
              paddingVertical: 12,
              fontFamily: 'Kanit_400Regular',
              fontSize: 15,
              color: '#111827',
              marginBottom: 18,
            }}
          />

          <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 14, color: '#4b5563', marginBottom: 8 }}>
            จำนวนเงิน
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
              borderRadius: 14,
              paddingHorizontal: 14,
              paddingVertical: 12,
              fontFamily: 'Kanit_400Regular',
              fontSize: 15,
              color: '#111827',
              marginBottom: 18,
            }}
          />

          <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 14, color: '#4b5563', marginBottom: 8 }}>
            ประเภท
          </Text>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
            <TouchableOpacity
              onPress={() => setTransaction(prev => (prev ? { ...prev, type: 1 } : prev))}
              style={{
                flex: 1,
                borderRadius: 14,
                paddingVertical: 12,
                alignItems: 'center',
                backgroundColor: transaction?.type === 1 ? '#22c55e' : '#f3f4f6',
              }}
            >
              <Text style={{ color: transaction?.type === 1 ? 'white' : '#374151', fontFamily: 'Kanit_600SemiBold' }}>
                เงินเข้า
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setTransaction(prev => (prev ? { ...prev, type: 0 } : prev))}
              style={{
                flex: 1,
                borderRadius: 14,
                paddingVertical: 12,
                alignItems: 'center',
                backgroundColor: transaction?.type === 0 ? '#ef4444' : '#f3f4f6',
              }}
            >
              <Text style={{ color: transaction?.type === 0 ? 'white' : '#374151', fontFamily: 'Kanit_600SemiBold' }}>
                เงินออก
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleSave}
            disabled={btnStatus !== 'idle' || !transaction}
            style={{
              backgroundColor: btnStatus === 'idle' ? '#4ec1a0' : '#9ca3af',
              borderRadius: 999,
              alignItems: 'center',
              paddingVertical: 15,
              marginBottom: 12,
            }}
          >
            <Text style={{ color: 'white', fontFamily: 'Kanit_600SemiBold', fontSize: 16 }}>
              {btnStatus === 'saving' ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleDelete}
            disabled={btnStatus !== 'idle' || !transaction}
            style={{
              borderWidth: 1,
              borderColor: '#fecaca',
              borderRadius: 999,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 8,
              paddingVertical: 15,
            }}
          >
            <MaterialIcons name="delete-outline" size={20} color="#dc2626" />
            <Text style={{ color: '#dc2626', fontFamily: 'Kanit_600SemiBold', fontSize: 16 }}>
              {btnStatus === 'deleting' ? 'กำลังลบ...' : 'ลบรายการนี้'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}