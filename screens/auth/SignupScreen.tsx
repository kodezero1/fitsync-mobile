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
import { TextInput, LoadingSpinner } from '../../components';
import { authAPI, tokenUtils } from '../../services/api';

interface SignupScreenProps {
  onSignupSuccess: () => void;
  onNavigateToLogin: () => void;
}

const SignupScreen: React.FC<SignupScreenProps> = ({ onSignupSuccess, onNavigateToLogin }) => {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    if (!email.trim() || !username.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return false;
    }

    return true;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const response = await authAPI.register(email.trim(), username.trim(), password);
      
      if (response.success && response.token) {
        await tokenUtils.setToken(response.token);
        Alert.alert(
          'Account Created',
          'Welcome to FitSync! Your account has been created successfully.',
          [{ text: 'OK', onPress: onSignupSuccess }]
        );
      } else {
        Alert.alert('Signup Failed', response.message || 'Could not create account');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      Alert.alert(
        'Signup Failed', 
        error.response?.data?.message || 'Network error. Please try again.'
      );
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
            Create Account
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textLight }]}>
            Join FitSync and start your fitness journey
          </Text>
        </View>

        <View style={styles.form}>
          <TextInput
            inputName="email"
            labelText="Email"
            placeholder="Enter your email"
            onChange={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <TextInput
            inputName="username"
            labelText="Username"
            placeholder="Choose a username"
            onChange={setUsername}
            autoCapitalize="none"
            style={styles.input}
          />

          <TextInput
            inputName="password"
            labelText="Password"
            placeholder="Create a password"
            onChange={setPassword}
            secureTextEntry
            style={styles.input}
          />

          <TextInput
            inputName="confirmPassword"
            labelText="Confirm Password"
            placeholder="Confirm your password"
            onChange={setConfirmPassword}
            secureTextEntry
            style={styles.input}
          />

          <TouchableOpacity
            style={[styles.signupButton, { backgroundColor: theme.colors.accent }]}
            onPress={handleSignup}
            disabled={isLoading}
          >
            {isLoading ? (
              <LoadingSpinner color={theme.colors.accentText} />
            ) : (
              <Text style={[styles.signupButtonText, { color: theme.colors.accentText }]}>
                Create Account
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: theme.colors.textLight }]}>
              Already have an account?
            </Text>
            <TouchableOpacity onPress={onNavigateToLogin}>
              <Text style={[styles.loginLink, { color: theme.colors.accent }]}>
                Sign In
              </Text>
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
  signupButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  signupButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
    marginRight: 8,
  },
  loginLink: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default SignupScreen;