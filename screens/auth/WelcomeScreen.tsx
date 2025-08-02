import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface WelcomeScreenProps {
  onNavigateToLogin: () => void;
  onNavigateToSignup: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onNavigateToLogin,
  onNavigateToSignup,
}) => {
  const { theme } = useTheme();

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <View style={[styles.logo, { backgroundColor: theme.colors.accent }]}>
          <Text style={[styles.logoText, { color: theme.colors.accentText }]}>
            FS
          </Text>
        </View>
        
        <Text style={[styles.title, { color: theme.colors.text }]}>
          FitSync
        </Text>
        
        <Text style={[styles.subtitle, { color: theme.colors.textLight }]}>
          Your Ultimate Fitness Companion
        </Text>
      </View>

      <View style={styles.features}>
        <View style={styles.feature}>
          <View style={[styles.featureIcon, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.featureIconText, { color: theme.colors.accent }]}>📊</Text>
          </View>
          <Text style={[styles.featureTitle, { color: theme.colors.text }]}>
            Track Progress
          </Text>
          <Text style={[styles.featureDescription, { color: theme.colors.textLight }]}>
            Monitor your workouts and see your strength gains over time
          </Text>
        </View>

        <View style={styles.feature}>
          <View style={[styles.featureIcon, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.featureIconText, { color: theme.colors.accent }]}>🏋️</Text>
          </View>
          <Text style={[styles.featureTitle, { color: theme.colors.text }]}>
            Custom Workouts
          </Text>
          <Text style={[styles.featureDescription, { color: theme.colors.textLight }]}>
            Create personalized workout routines that fit your goals
          </Text>
        </View>

        <View style={styles.feature}>
          <View style={[styles.featureIcon, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.featureIconText, { color: theme.colors.accent }]}>👥</Text>
          </View>
          <Text style={[styles.featureTitle, { color: theme.colors.text }]}>
            Social Features
          </Text>
          <Text style={[styles.featureDescription, { color: theme.colors.textLight }]}>
            Connect with friends and share your fitness journey
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: theme.colors.accent }]}
          onPress={onNavigateToSignup}
        >
          <Text style={[styles.primaryButtonText, { color: theme.colors.accentText }]}>
            Get Started
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryButton, { borderColor: theme.colors.accent }]}
          onPress={onNavigateToLogin}
        >
          <Text style={[styles.secondaryButtonText, { color: theme.colors.accent }]}>
            Sign In
          </Text>
        </TouchableOpacity>

        <View style={styles.demoInfo}>
          <Text style={[styles.demoText, { color: theme.colors.textLight }]}>
            Want to explore first?
          </Text>
          <TouchableOpacity onPress={onNavigateToLogin}>
            <Text style={[styles.demoLink, { color: theme.colors.accent }]}>
              Try the demo account →
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  features: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 40,
  },
  feature: {
    alignItems: 'center',
    marginBottom: 32,
  },
  featureIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIconText: {
    fontSize: 24,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  actions: {
    paddingBottom: 40,
  },
  primaryButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    marginBottom: 24,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  demoInfo: {
    alignItems: 'center',
  },
  demoText: {
    fontSize: 14,
    marginBottom: 4,
  },
  demoLink: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default WelcomeScreen;