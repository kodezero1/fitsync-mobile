import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { Alert } from 'react-native';
import Constants from 'expo-constants';

export interface SocialAuthResult {
  success: boolean;
  user?: {
    id: string;
    email: string;
    name: string;
    photo?: string;
  };
  error?: string;
}

export class SocialAuthService {
  static async configureGoogleSignIn() {
    try {
      console.log('Debug - Full Constants object:', JSON.stringify(Constants, null, 2));
      console.log('Debug - Constants.expoConfig:', Constants.expoConfig);
      console.log('Debug - Constants.manifest:', Constants.manifest);
      console.log('Debug - Constants.manifest2:', Constants.manifest2);
      
      // Try different ways to access the config
      const webClientId = process.env.GOOGLE_WEB_CLIENT_ID || 
                         Constants.expoConfig?.extra?.googleWebClientId ||
                         Constants.manifest?.extra?.googleWebClientId ||
                         Constants.manifest2?.extra?.expoClient?.extra?.googleWebClientId;
      
      console.log('Google Web Client ID:', webClientId ? 'Found' : 'Not found');
      console.log('Source:', process.env.GOOGLE_WEB_CLIENT_ID ? 'Environment' : 'App Config');
      
      if (!webClientId) {
        console.error('Google Web Client ID not found in environment or app config');
        // For now, use the hardcoded value as fallback
        const fallbackClientId = '130279417499-umkcloghn90cu8d1akiciedm9i0hs7oh.apps.googleusercontent.com';
        console.log('Using hardcoded fallback client ID');
        
        GoogleSignin.configure({
          webClientId: fallbackClientId,
          offlineAccess: true,
          hostedDomain: '',
          forceCodeForRefreshToken: true,
        });
        
        console.log('Google Sign-In configured with fallback');
        return;
      }
      
      GoogleSignin.configure({
        webClientId: webClientId,
        offlineAccess: true,
        hostedDomain: '',
        forceCodeForRefreshToken: true,
      });
      
      console.log('Google Sign-In configured successfully');
    } catch (error) {
      console.error('Google Sign-In configuration error:', error);
    }
  }

  static async signInWithGoogle(): Promise<SocialAuthResult> {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      
      if (userInfo.user) {
        return {
          success: true,
          user: {
            id: userInfo.user.id,
            email: userInfo.user.email,
            name: userInfo.user.name || '',
            photo: userInfo.user.photo || undefined,
          }
        };
      }
      
      return {
        success: false,
        error: 'Failed to get user information'
      };
    } catch (error: any) {
      console.error('Google Sign-In error:', error);
      
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        return {
          success: false,
          error: 'Sign-in was cancelled'
        };
      } else if (error.code === statusCodes.IN_PROGRESS) {
        return {
          success: false,
          error: 'Sign-in is already in progress'
        };
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        return {
          success: false,
          error: 'Google Play Services not available'
        };
      } else {
        return {
          success: false,
          error: error.message || 'Google Sign-In failed'
        };
      }
    }
  }

  static async signOutGoogle(): Promise<void> {
    try {
      await GoogleSignin.signOut();
    } catch (error) {
      console.error('Google Sign-Out error:', error);
    }
  }

  static async isGoogleSignedIn(): Promise<boolean> {
    try {
      return await GoogleSignin.isSignedIn();
    } catch (error) {
      console.error('Check Google sign-in status error:', error);
      return false;
    }
  }

  // Apple Sign-In (iOS only)
  static async signInWithApple(): Promise<SocialAuthResult> {
    // Note: Apple Sign-In requires additional setup and is iOS only
    // For now, return a placeholder
    Alert.alert(
      'Apple Sign-In',
      'Apple Sign-In is not yet implemented. Please use email/password or Google Sign-In.'
    );
    
    return {
      success: false,
      error: 'Apple Sign-In not implemented'
    };
  }

  // Generic social login handler that could be extended
  static async handleSocialLogin(provider: 'google' | 'apple'): Promise<SocialAuthResult> {
    switch (provider) {
      case 'google':
        return await this.signInWithGoogle();
      case 'apple':
        return await this.signInWithApple();
      default:
        return {
          success: false,
          error: 'Unsupported social login provider'
        };
    }
  }
}