import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

import { getSessionUser } from '../services/auth';

export default function Welcome() {
  useEffect(() => {
    async function hydrateSession() {
      const user = await getSessionUser();
      if (user) {
        router.replace('/(tabs)/home');
      }
    }

    hydrateSession();
  }, []);

  return (
    <View style={{
      flex: 1,
      justifyContent: "center",
      backgroundColor: "#cef7eb",
    }}>
      <Image
        source={require("../assets/images/welcome.png")}
        style={{
          width: "100%",
          height: 300,
          resizeMode: "contain",
          marginTop: 50,
        }}
      />
      <View
        style={{
          marginTop: 80,
          paddingHorizontal: 20,
        }}
      >
        <Text
          style={{
            fontSize: 28,
            color: "#259172",
            textAlign: "center",
            fontFamily: "Kanit_400Regular"
          }}
        >
          บันทึก
        </Text>
        <Text
          style={{
            fontSize: 28,
            color: "#259172",
            textAlign: "center",
            fontFamily: "Kanit_400Regular"
          }}
        >
          รายรับรายจ่าย
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/login')}
          style={{
            marginTop: 40,
            backgroundColor: '#4ec1a0',
            paddingVertical: 20,
            paddingHorizontal: 30,
            borderRadius: 45,
            flexDirection: 'row',
            justifyContent: 'center',
            shadowColor: '#259172',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 5,
            elevation: 5,
          }}
        >
          <Text style={{
            fontSize: 18,
            color: '#fff',
            fontFamily: 'Kanit_400Regular',
          }}>
            เข้าสู่ระบบ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push('/register')}
          style={{
            marginTop: 16,
            borderWidth: 1,
            borderColor: '#4ec1a0',
            paddingVertical: 20,
            paddingHorizontal: 30,
            borderRadius: 45,
            flexDirection: 'row',
            justifyContent: 'center',
            backgroundColor: 'white',
          }}
        >
          <Text style={{
            fontSize: 18,
            color: '#259172',
            fontFamily: 'Kanit_400Regular',
          }}>
            สมัครสมาชิก
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}