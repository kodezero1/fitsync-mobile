import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { TextInput, LoadingSpinner } from '../../components';
import { authAPI, tokenUtils } from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const { theme } = useTheme();
  const { isBiometricEnabled, authenticateWithBiometrics, signInWithSocial } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both username and password');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authAPI.login(username.trim(), password);
      
      if (response.success && response.token) {
        await tokenUtils.setToken(response.token);
        onLoginSuccess();
      } else {
        Alert.alert('Login Failed', response.message || 'Invalid credentials');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      Alert.alert(
        'Login Failed', 
        error.response?.data?.message || 'Network error. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setUsername('demo_user');
    setPassword('demo123');
    
    setIsLoading(true);
    try {
      console.log('Attempting demo login...');
      const response = await authAPI.login('demo_user', 'demo123');
      console.log('Demo login response:', response);
      
      if (response.success && response.token) {
        await tokenUtils.setToken(response.token);
        console.log('Demo login successful, calling onLoginSuccess');
        onLoginSuccess();
      } else {
        console.log('Demo login failed - no success or token:', response);
        Alert.alert('Demo Login Failed', response.message || 'Demo account not available');
      }
    } catch (error: any) {
      console.error('Demo login error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Could not connect to demo account';
      Alert.alert('Demo Login Failed', `Error: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    if (!isBiometricEnabled) return;

    setIsLoading(true);
    try {
      const success = await authenticateWithBiometrics();
      if (success) {
        onLoginSuccess();
      } else {
        Alert.alert('Authentication Failed', 'Biometric authentication was not successful');
      }
    } catch (error) {
      Alert.alert('Authentication Error', 'An error occurred during biometric authentication');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    setIsLoading(true);
    try {
      const success = await signInWithSocial(provider);
      if (success) {
        onLoginSuccess();
      } else {
        Alert.alert('Social Login Failed', `${provider} sign-in was not successful`);
      }
    } catch (error) {
      Alert.alert('Social Login Error', `An error occurred during ${provider} sign-in`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Welcome Back
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textLight }]}>
            Sign in to continue your fitness journey
          </Text>
        </View>

        <View style={styles.form}>
          <TextInput
            inputName="username"
            labelText="Username"
            placeholder="Enter your username"
            onChange={setUsername}
            style={styles.input}
          />

          <TextInput
            inputName="password"
            labelText="Password"
            placeholder="Enter your password"
            onChange={setPassword}
            secureTextEntry
            style={styles.input}
          />

          <TouchableOpacity
            style={[styles.loginButton, { backgroundColor: theme.colors.accent }]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <LoadingSpinner color={theme.colors.accentText} />
            ) : (
              <Text style={[styles.loginButtonText, { color: theme.colors.accentText }]}>
                Sign In
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
            <Text style={[styles.dividerText, { color: theme.colors.textLight }]}>or</Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
          </View>

          <TouchableOpacity
            style={[styles.demoButton, { borderColor: theme.colors.accent }]}
            onPress={handleDemoLogin}
            disabled={isLoading}
          >
            <Text style={[styles.demoButtonText, { color: theme.colors.accent }]}>
              Try Demo Account
            </Text>
          </TouchableOpacity>

          <View style={styles.demoInfo}>
            <Text style={[styles.demoInfoText, { color: theme.colors.textLight }]}>
              Demo credentials: demo_user / demo123
            </Text>
          </View>

          {isBiometricEnabled && (
            <>
              <View style={styles.divider}>
                <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
                <Text style={[styles.dividerText, { color: theme.colors.textLight }]}>or</Text>
                <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
              </View>

              <TouchableOpacity
                style={[styles.biometricButton, { borderColor: theme.colors.accent }]}
                onPress={handleBiometricLogin}
                disabled={isLoading}
              >
                <Ionicons 
                  name="finger-print" 
                  size={24} 
                  color={theme.colors.accent} 
                  style={styles.biometricIcon}
                />
                <Text style={[styles.biometricButtonText, { color: theme.colors.accent }]}>
                  Use Biometric Login
                </Text>
              </TouchableOpacity>
            </>
          )}

          <View style={styles.socialButtons}>
            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: '#4285F4' }]}
              onPress={() => handleSocialLogin('google')}
              disabled={isLoading}
            >
              <Ionicons name="logo-google" size={20} color="white" style={styles.socialIcon} />
              <Text style={styles.socialButtonText}>Continue with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: '#000000' }]}
              onPress={() => handleSocialLogin('apple')}
              disabled={isLoading}
            >
              <Ionicons name="logo-apple" size={20} color="white" style={styles.socialIcon} />
              <Text style={styles.socialButtonText}>Continue with Apple</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  input: {
    marginBottom: 16,
  },
  loginButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    paddingHorizontal: 16,
    fontSize: 14,
  },
  demoButton: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
  },
  demoButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  demoInfo: {
    marginTop: 16,
    alignItems: 'center',
  },
  demoInfoText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    marginTop: 16,
  },
  biometricIcon: {
    marginRight: 8,
  },
  biometricButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  socialButtons: {
    marginTop: 24,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  socialIcon: {
    marginRight: 12,
  },
  socialButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default LoginScreen;