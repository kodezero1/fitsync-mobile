import React from 'react';
import { ActivityIndicator, ActivityIndicatorProps, StyleSheet } from 'react-native';

interface Props extends Partial<ActivityIndicatorProps> {
  useDefaultAccentColor?: boolean;
}

const LoadingSpinner: React.FC<Props> = ({ 
  useDefaultAccentColor = false, 
  size = 'small',
  color,
  style,
  ...props 
}) => {
  const spinnerColor = color || (useDefaultAccentColor ? '#007AFF' : '#FF6B35');
  
  return (
    <ActivityIndicator
      size={size}
      color={spinnerColor}
      style={[styles.spinner, style]}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  spinner: {
    alignSelf: 'center',
  },
});

export default LoadingSpinner;