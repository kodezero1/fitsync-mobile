import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import OfflineIndicator from '../components/OfflineIndicator';
import LogStack from './LogStack';
import BuilderStack from './BuilderStack';
import FindStack from './FindStack';
import ProfileStack from './ProfileStack';

const Tab = createBottomTabNavigator();

export type TabParamList = {
  Log: undefined;
  Builder: undefined;
  Find: undefined;
  Profile: undefined;
};

const TabNavigator: React.FC = () => {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textLight,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Log"
        component={LogStack}
        options={{
          tabBarLabel: 'Log',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="fitness" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Builder"
        component={BuilderStack}
        options={{
          tabBarLabel: 'Builder',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="construct" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Find"
        component={FindStack}
        options={{
          tabBarLabel: 'Find',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="search" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{
          tabBarLabel: 'Profile',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <View style={{ position: 'relative' }}>
              <Ionicons name="person" size={size} color={color} />
              <OfflineIndicator style={{ 
                position: 'absolute', 
                top: -2, 
                right: -6,
                transform: [{ scale: 0.8 }] 
              }} />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;