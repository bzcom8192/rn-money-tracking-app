import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import { getSessionUser } from '../services/auth';

export default function Index() {
  useEffect(() => {
    const timer = setTimeout(async () => {
      const user = await getSessionUser();
      router.replace(user ? "/(tabs)/home" : "/welcome");
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        backgroundColor: "#4ec1a0",
      }}
    >
      <Text
        style={{
          fontSize: 32,
          color: "#fff",
          textAlign: "center",
          marginTop: 20,
          fontFamily: "Kanit_600SemiBold"
        }}
      >Money Tracking</Text>
      <Text
        style={{
          fontSize: 20,
          color: "#fff",
          textAlign: "center",
          fontFamily: "Kanit_400Regular"
        }}
      >รายรับรายจ่ายของฉัน</Text>
      <ActivityIndicator
        size="large"
        color="#fff"
        style={{
          marginTop: 30,
        }}
      />
      <View
        style={{
          display: "flex",
          flexDirection: "column",
          position: "absolute",
          bottom: 50,
          width: "100%",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 20,
            color: "#e3e920",
            textAlign: "center",
            fontFamily: "Kanit_600SemiBold"
          }}
        >
          Created by 6852D10006
        </Text>
        <Text
          style={{
            fontSize: 20,
            color: "#e3e920",
            textAlign: "center",
            fontFamily: "Kanit_600SemiBold"
          }}
        >
          -SAU-
        </Text>
      </View>
    </View>
  );
}
