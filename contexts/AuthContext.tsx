import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tokenUtils, authAPI } from '../services/api';
import { BiometricService } from '../services/biometric';
import { SocialAuthService, SocialAuthResult } from '../services/socialAuth';

interface User {
  id: string;
  username: string;
  email: string;
  bio?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isBiometricEnabled: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  enableBiometricAuth: () => Promise<boolean>;
  disableBiometricAuth: () => Promise<void>;
  authenticateWithBiometrics: () => Promise<boolean>;
  signInWithSocial: (provider: 'google' | 'apple') => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);

  const checkAuthStatus = async () => {
    try {
      const token = await tokenUtils.getToken();
      const biometricEnabledStr = await AsyncStorage.getItem('biometricEnabled');
      setIsBiometricEnabled(biometricEnabledStr === 'true');

      if (token) {
        // Try to validate token with backend
        const response = await authAPI.loginWithToken();
        console.log('checkAuthStatus response:', response);
        if (response.success && response.userData) {
          setUser({
            id: response.userData._id,
            username: response.userData.username,
            email: response.userData.email,
            bio: response.userData.bio,
          });
        } else {
          // Token is invalid, remove it
          await tokenUtils.removeToken();
          setUser(null);
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      // Remove invalid token
      await tokenUtils.removeToken();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const response = await authAPI.login(username, password);
      
      if (response.success && response.token && response.userData) {
        await tokenUtils.setToken(response.token);
        setUser({
          id: response.userData._id,
          username: response.userData.username,
          email: response.userData.email,
          bio: response.userData.bio,
        });

        // Prompt for biometric setup after successful login
        if (!isBiometricEnabled) {
          const isAvailable = await BiometricService.isAvailable();
          if (isAvailable) {
            const shouldEnable = await BiometricService.promptForBiometricSetup();
            if (shouldEnable) {
              await enableBiometricAuth();
            }
          }
        }

        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await tokenUtils.removeToken();
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const enableBiometricAuth = async (): Promise<boolean> => {
    try {
      const isAvailable = await BiometricService.isAvailable();
      if (!isAvailable) {
        return false;
      }

      const result = await BiometricService.authenticate('Enable biometric authentication');
      if (result.success) {
        await AsyncStorage.setItem('biometricEnabled', 'true');
        setIsBiometricEnabled(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Enable biometric auth failed:', error);
      return false;
    }
  };

  const disableBiometricAuth = async (): Promise<void> => {
    try {
      await AsyncStorage.setItem('biometricEnabled', 'false');
      setIsBiometricEnabled(false);
    } catch (error) {
      console.error('Disable biometric auth failed:', error);
    }
  };

  const authenticateWithBiometrics = async (): Promise<boolean> => {
    try {
      if (!isBiometricEnabled) {
        return false;
      }

      const result = await BiometricService.authenticate('Authenticate to access your account');
      return result.success;
    } catch (error) {
      console.error('Biometric authentication failed:', error);
      return false;
    }
  };

  const signInWithSocial = async (provider: 'google' | 'apple'): Promise<boolean> => {
    try {
      const result = await SocialAuthService.handleSocialLogin(provider);
      
      if (result.success && result.user) {
        // Here you would typically send the social login data to your backend
        // For now, we'll create a temporary implementation
        console.log('Social login successful:', result.user);
        
        // In a real implementation, you'd call your backend API with the social login data
        // const response = await authAPI.socialLogin(provider, result.user);
        
        // For demo purposes, we'll simulate a successful login
        setUser({
          id: result.user.id,
          username: result.user.name.replace(/\s+/g, '_').toLowerCase(),
          email: result.user.email,
          bio: `Signed in with ${provider}`,
        });
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Social login failed:', error);
      return false;
    }
  };

  useEffect(() => {
    // Configure social auth services
    SocialAuthService.configureGoogleSignIn();
    checkAuthStatus();
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    isBiometricEnabled,
    login,
    logout,
    checkAuthStatus,
    enableBiometricAuth,
    disableBiometricAuth,
    authenticateWithBiometrics,
    signInWithSocial,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};