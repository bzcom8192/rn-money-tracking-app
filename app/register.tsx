import { supabase } from '@/services/supabase';
import { MoneyUser } from '@/types';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { setSessionUser } from '../services/auth';

export default function Register() {
    const [fname, setFname] = useState('');
    const [lname, setLname] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleRegister() {
        if (!fname.trim() || !lname.trim() || !username.trim() || !password.trim()) {
            Alert.alert('กรุณากรอกข้อมูลให้ครบถ้วน', 'โปรดกรอกชื่อ นามสกุล ชื่อผู้ใช้ และรหัสผ่าน');
            return;
        }

        setIsSubmitting(true);
        const { data: existingUser } = await supabase
            .from('money_users_tb')
            .select('id')
            .eq('username', username.trim())
            .maybeSingle();

        if (existingUser) {
            setIsSubmitting(false);
            Alert.alert('สมัครสมาชิกไม่สำเร็จ', 'ชื่อผู้ใช้นี้ถูกใช้แล้ว');
            return;
        }

        const { data, error } = await supabase
            .from('money_users_tb')
            .insert({
                fname: fname.trim(),
                lname: lname.trim(),
                username: username.trim(),
                email: email.trim() || null,
                password,
            })
            .select('*')
            .single();
        setIsSubmitting(false);

        if (error || !data) {
            console.error('Registration error:', error);
            Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถสมัครสมาชิกได้ โปรดลองอีกครั้ง');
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
            <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 24 }}>
                <View style={{ backgroundColor: 'white', borderRadius: 28, padding: 24, elevation: 4 }}>
                    <Text style={{ fontFamily: 'Kanit_700Bold', fontSize: 30, color: '#249b7a', marginBottom: 6 }}>
                        สมัครสมาชิก
                    </Text>
                    <Text style={{ fontFamily: 'Kanit_400Regular', fontSize: 15, color: '#6b7280', marginBottom: 24 }}>
                        สร้างบัญชีใหม่เพื่อบันทึกรายรับรายจ่าย
                    </Text>

                    <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 14, color: '#374151', marginBottom: 8 }}>ชื่อ</Text>
                    <TextInput value={fname} onChangeText={setFname} placeholder="ชื่อ" placeholderTextColor="#9ca3af" style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Kanit_400Regular', fontSize: 15, color: '#111827', marginBottom: 16 }} />

                    <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 14, color: '#374151', marginBottom: 8 }}>นามสกุล</Text>
                    <TextInput value={lname} onChangeText={setLname} placeholder="นามสกุล" placeholderTextColor="#9ca3af" style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Kanit_400Regular', fontSize: 15, color: '#111827', marginBottom: 16 }} />

                    <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 14, color: '#374151', marginBottom: 8 }}>ชื่อผู้ใช้</Text>
                    <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" placeholder="username" placeholderTextColor="#9ca3af" style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Kanit_400Regular', fontSize: 15, color: '#111827', marginBottom: 16 }} />

                    <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 14, color: '#374151', marginBottom: 8 }}>อีเมล</Text>
                    <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="email@example.com" placeholderTextColor="#9ca3af" style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Kanit_400Regular', fontSize: 15, color: '#111827', marginBottom: 16 }} />

                    <Text style={{ fontFamily: 'Kanit_500Medium', fontSize: 14, color: '#374151', marginBottom: 8 }}>รหัสผ่าน</Text>
                    <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="password" placeholderTextColor="#9ca3af" style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Kanit_400Regular', fontSize: 15, color: '#111827', marginBottom: 24 }} />

                    <TouchableOpacity
                        onPress={handleRegister}
                        disabled={isSubmitting}
                        style={{ backgroundColor: isSubmitting ? '#9ca3af' : '#4ec1a0', borderRadius: 999, alignItems: 'center', paddingVertical: 15, marginBottom: 14 }}
                    >
                        <Text style={{ color: 'white', fontFamily: 'Kanit_600SemiBold', fontSize: 16 }}>
                            {isSubmitting ? 'กำลังสมัครสมาชิก...' : 'สมัครสมาชิก'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => router.push('/login')}>
                        <Text style={{ color: '#249b7a', textAlign: 'center', fontFamily: 'Kanit_500Medium', fontSize: 15 }}>
                            มีบัญชีแล้ว? เข้าสู่ระบบ
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}