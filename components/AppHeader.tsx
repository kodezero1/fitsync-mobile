import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import NotificationBell from './NotificationBell';

interface AppHeaderProps {
  title?: string;
  showNotifications?: boolean;
  rightComponent?: React.ReactNode;
  leftComponent?: React.ReactNode;
  style?: any;
}

const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  showNotifications = true,
  rightComponent,
  leftComponent,
  style,
}) => {
  const { theme } = useTheme();

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: theme.colors.body,
        borderBottomColor: theme.colors.border,
      },
      style
    ]}>
      {/* Left side */}
      <View style={styles.leftSide}>
        {leftComponent}
      </View>

      {/* Title */}
      {title && (
        <View style={styles.titleContainer}>
          <Text style={[
            styles.title,
            {
              color: theme.colors.text,
              fontSize: theme.fontSize.xl,
              fontWeight: theme.fontWeight.medium,
            }
          ]}>
            {title}
          </Text>
        </View>
      )}

      {/* Right side */}
      <View style={styles.rightSide}>
        {rightComponent}
        {showNotifications && (
          <NotificationBell size={24} style={styles.notificationBell} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    minHeight: 56,
  },
  leftSide: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-start',
  },
  titleContainer: {
    flex: 2,
    alignItems: 'center',
  },
  title: {
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  rightSide: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  notificationBell: {
    marginLeft: 8,
  },
});

export default AppHeader;