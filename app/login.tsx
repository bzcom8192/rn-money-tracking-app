import { supabase } from '@/services/supabase';
import { MoneyUser } from '@/types';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { setSessionUser } from '../services/auth';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin() {
    if (!username.trim() || !password.trim()) {
      Alert.alert('กรุณากรอกข้อมูลให้ครบถ้วน', 'โปรดกรอกชื่อผู้ใช้และรหัสผ่าน');
      return;
    }

    setIsSubmitting(true);
    const { data, error } = await supabase
      .from('money_users_tb')
      .select('*')
      .eq('username', username.trim())
      .eq('password', password)
      .single();
    setIsSubmitting(false);

    if (error || !data) {
      Alert.alert('เข้าสู่ระบบไม่สำเร็จ', 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
      return;
    }

    await setSessionUser(data as MoneyUser);
    router.replace('/(tabs)/home');
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: '#e9fbf5' }}
    >
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24 }}>
        <View style={{ backgroundColor: 'white', borderRadius: 28, padding: 24, elevation: 4 }}>
          <Text style={{ fontFamily: 'Kanit_700Bold', fontSize: 30, color: '#249b7a', marginBottom: 6 }}>
            เข้าสู่ระบบ
          </Text>
          <Text style={{ fontFamily: 'Kanit_400Regular', fontSize: 15, color: '#6b7280', marginBottom: 24 }}>
            เข้าสู่ระบบเพื่อดูรายรับรายจ่ายของคุณ
          </Text>

          <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 14, color: '#374151', marginBottom: 8 }}>
            ชื่อผู้ใช้
          </Text>
          <TextInput
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholder="username"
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
              marginBottom: 16,
            }}
          />

          <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 14, color: '#374151', marginBottom: 8 }}>
            รหัสผ่าน
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="password"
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
              marginBottom: 24,
            }}
          />

          <TouchableOpacity
            onPress={handleLogin}
            disabled={isSubmitting}
            style={{
              backgroundColor: isSubmitting ? '#9ca3af' : '#4ec1a0',
              borderRadius: 999,
              alignItems: 'center',
              paddingVertical: 15,
              marginBottom: 14,
            }}
          >
            <Text style={{ color: 'white', fontFamily: 'Kanit_600SemiBold', fontSize: 16 }}>
              {isSubmitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={{ color: '#249b7a', textAlign: 'center', fontFamily: 'Kanit_500Medium', fontSize: 15 }}>
              ยังไม่มีบัญชี? สมัครสมาชิก
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}