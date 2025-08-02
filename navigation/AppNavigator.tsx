import React from 'react';
import { View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { LoadingSpinner } from '../components';
import AuthStack from './AuthStack';
import TabNavigator from './TabNavigator';

const AppNavigator: React.FC = () => {
  const { theme } = useTheme();
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.background,
      }}>
        <LoadingSpinner size="large" color={theme.colors.accent} />
      </View>
    );
  }

  return isAuthenticated ? <TabNavigator /> : <AuthStack />;
};

export default AppNavigator;