import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#16213E',
          borderTopColor: '#1E2A47',
          borderTopWidth: 1,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          paddingTop: 8,
          height: Platform.OS === 'ios' ? 80 : 70,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: '#4ACF7C',
        tabBarInactiveTintColor: '#708090',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: Platform.OS === 'ios' ? 4 : 0,
          fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
        },
        tabBarIconStyle: {
          marginBottom: Platform.OS === 'ios' ? 4 : 0,
        },
        tabBarAccessibilityRole: 'tablist',
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "checkmark-done-circle" : "checkmark-done-circle-outline"} 
              size={size} 
              color={color} 
            />
          ),
          tabBarAccessibilityLabel: 'Tasks tab, manage your daily tasks',
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'Insights',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "analytics" : "analytics-outline"} 
              size={size} 
              color={color} 
            />
          ),
          tabBarAccessibilityLabel: 'Insights tab, view your progress statistics',
        }}
      />
      <Tabs.Screen
        name="health"
        options={{
          title: 'Health',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "nutrition" : "nutrition-outline"} 
              size={size} 
              color={color} 
            />
          ),
          tabBarAccessibilityLabel: 'Health tab, access diet plans and wellness tips',
        }}
      />
    </Tabs>
  );
}