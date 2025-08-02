import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';

const Stack = createNativeStackNavigator();

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Signup: undefined;
};

const AuthStack: React.FC = () => {
  const { theme } = useTheme();
  const { checkAuthStatus } = useAuth();

  const handleLoginSuccess = () => {
    checkAuthStatus();
  };

  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.card,
        },
        headerTintColor: theme.colors.text,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: theme.colors.background,
        },
      }}
    >
      <Stack.Screen
        name="Welcome"
        options={{
          headerShown: false,
        }}
      >
        {({ navigation }) => (
          <WelcomeScreen
            onNavigateToLogin={() => navigation.navigate('Login')}
            onNavigateToSignup={() => navigation.navigate('Signup')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen
        name="Login"
        options={{
          title: 'Sign In',
          headerBackTitleVisible: false,
        }}
      >
        {() => <LoginScreen onLoginSuccess={handleLoginSuccess} />}
      </Stack.Screen>
      <Stack.Screen
        name="Signup"
        options={{
          title: 'Create Account',
          headerBackTitleVisible: false,
        }}
      >
        {({ navigation }) => (
          <SignupScreen
            onSignupSuccess={handleLoginSuccess}
            onNavigateToLogin={() => navigation.navigate('Login')}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

export default AuthStack;