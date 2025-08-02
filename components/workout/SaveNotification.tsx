import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';

interface SaveNotificationProps {
  visible: boolean;
  isLoading: boolean;
  message?: string;
  duration?: number;
}

const { width: screenWidth } = Dimensions.get('window');

const SaveNotification: React.FC<SaveNotificationProps> = ({
  visible,
  isLoading,
  message = 'Saved',
  duration = 3000,
}) => {
  const { theme } = useTheme();
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      if (isLoading) {
        // Show loading state
        Animated.parallel([
          Animated.timing(slideAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();

        // Start rotation animation for loading dots
        const rotationAnimation = Animated.loop(
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          })
        );
        rotationAnimation.start();

        return () => rotationAnimation.stop();
      } else {
        // Show success state with morphing animation
        Animated.sequence([
          // First, scale down slightly
          Animated.timing(scaleAnim, {
            toValue: 0.8,
            duration: 150,
            useNativeDriver: true,
          }),
          // Then scale back up and show checkmark
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
          }),
        ]).start();

        // Hide after duration
        const hideTimer = setTimeout(() => {
          Animated.parallel([
            Animated.timing(slideAnim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
          ]).start();
        }, duration);

        return () => clearTimeout(hideTimer);
      }
    } else {
      // Hide immediately
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, isLoading]);

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [100, 0],
  });

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateY },
            { scale: scaleAnim },
          ],
          opacity: fadeAnim,
        },
      ]}
    >
      <View
        style={[
          styles.notification,
          {
            backgroundColor: isLoading 
              ? theme.colors.surface 
              : theme.colors.success || theme.colors.accent,
            borderColor: theme.colors.border,
          },
          !isLoading && styles.successNotification,
        ]}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Animated.View
              style={[
                styles.loadingDot,
                { backgroundColor: theme.colors.accent },
                { transform: [{ rotate }] },
              ]}
            />
            <Animated.View
              style={[
                styles.loadingDot,
                styles.loadingDotDelay1,
                { backgroundColor: theme.colors.accent },
                { transform: [{ rotate }] },
              ]}
            />
            <Animated.View
              style={[
                styles.loadingDot,
                styles.loadingDotDelay2,
                { backgroundColor: theme.colors.accent },
                { transform: [{ rotate }] },
              ]}
            />
          </View>
        ) : (
          <View style={styles.successContainer}>
            <Ionicons 
              name="checkmark-circle" 
              size={20} 
              color="white" 
            />
            <Text style={[styles.successText, { color: 'white' }]}>
              {message}
            </Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    right: 16,
    zIndex: 1000,
    elevation: 1000,
  },
  notification: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 80,
    justifyContent: 'center',
  },
  successNotification: {
    borderRadius: 20,
    minWidth: 100,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  loadingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  loadingDotDelay1: {
    transform: [{ rotate: '120deg' }],
  },
  loadingDotDelay2: {
    transform: [{ rotate: '240deg' }],
  },
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  successText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default SaveNotification;