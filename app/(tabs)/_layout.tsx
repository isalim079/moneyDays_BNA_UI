import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { MINT } from '@/src/constants/colors';

const headerStyles = {
  headerStyle: {
    backgroundColor: MINT.dark,
  },
  headerShadowVisible: true,
  headerTitleStyle: {
    fontWeight: '600' as const,
    fontSize: 18,
    color: MINT.pale,
  },
  headerTitleAlign: 'center' as const,
  headerBackVisible: false,
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        ...headerStyles,
        headerShown: true,
        tabBarActiveTintColor: MINT.pale,
        tabBarInactiveTintColor: MINT.light,
        tabBarStyle: {
          backgroundColor: MINT.dark,
          borderTopColor: MINT.medium,
        },
        tabBarLabelStyle: {
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          headerTitle: 'Dashboard',
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'Insights',
          headerTitle: 'Insights',
          tabBarLabel: 'Insights',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="analytics-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          headerTitle: 'Settings',
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
