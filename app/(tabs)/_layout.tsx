import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

export default function TabLayout() {
    return (
        <Tabs screenOptions={{
            tabBarActiveTintColor: 'white',
            tabBarStyle: {
                backgroundColor: '#4ec1a0'
            },
            tabBarInactiveTintColor: '#ccc',
            headerShown: false,
        }}>
            <Tabs.Screen
                name="income"
                options={{
                    tabBarLabelVisibilityMode: 'unlabeled',
                    tabBarIcon: ({ color }) =>  <Ionicons name="trending-up" size={32} color={color} />,
                }}
            />
            <Tabs.Screen
                name="home"
                options={{
                    tabBarLabelVisibilityMode: 'unlabeled',
                    tabBarIcon: ({ color }) => <Ionicons size={28} name="home" color={color} />,
                }}
            />
            <Tabs.Screen
                name="expenses"
                options={{
                    tabBarLabelVisibilityMode: 'unlabeled',
                    tabBarIcon: ({ color }) => <Ionicons name="trending-down" size={32} color={color} />,
                }}
            />
        </Tabs>
    );
}
