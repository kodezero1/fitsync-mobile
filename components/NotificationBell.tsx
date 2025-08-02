import React, { useState } from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  Modal,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../contexts/ThemeContext';

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'workout' | 'team' | 'achievement' | 'system';
  read: boolean;
  createdAt: string;
}

interface NotificationBellProps {
  size?: number;
  style?: any;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ 
  size = 24, 
  style 
}) => {
  const { theme } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      _id: '1',
      title: 'Workout Reminder',
      message: 'Time for your scheduled leg day workout!',
      type: 'workout',
      read: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    },
    {
      _id: '2',
      title: 'New Team Member',
      message: 'John joined your workout team',
      type: 'team',
      read: false,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    },
    {
      _id: '3',
      title: 'Achievement Unlocked',
      message: 'Congratulations! You completed 10 workouts this month',
      type: 'achievement',
      read: true,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationPress = (notification: Notification) => {
    // Mark as read
    setNotifications(prev =>
      prev.map(n =>
        n._id === notification._id ? { ...n, read: true } : n
      )
    );

    // Handle notification action based on type
    switch (notification.type) {
      case 'workout':
        // Navigate to workout log
        Alert.alert('Workout Reminder', notification.message);
        break;
      case 'team':
        // Navigate to team
        Alert.alert('Team Update', notification.message);
        break;
      case 'achievement':
        // Show achievement details
        Alert.alert('Achievement!', notification.message);
        break;
      default:
        Alert.alert(notification.title, notification.message);
    }
  };

  const handleMarkAllRead = () => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) {
      return 'Just now';
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else {
      return `${diffDays}d ago`;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'workout':
        return 'fitness';
      case 'team':
        return 'people';
      case 'achievement':
        return 'trophy';
      case 'system':
      default:
        return 'information-circle';
    }
  };

  const renderNotificationItem = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      onPress={() => handleNotificationPress(item)}
      style={[
        styles.notificationItem,
        {
          backgroundColor: item.read ? 'transparent' : theme.colors.buttonLight,
          borderBottomColor: theme.colors.border,
        }
      ]}
    >
      <View style={styles.notificationIcon}>
        <Ionicons
          name={getNotificationIcon(item.type)}
          size={20}
          color={theme.colors.accent}
        />
      </View>
      
      <View style={styles.notificationContent}>
        <Text style={[
          styles.notificationTitle,
          {
            color: theme.colors.text,
            fontSize: theme.fontSize.md,
            fontWeight: item.read ? theme.fontWeight.normal : theme.fontWeight.medium,
          }
        ]}>
          {item.title}
        </Text>
        
        <Text style={[
          styles.notificationMessage,
          {
            color: theme.colors.textLight,
            fontSize: theme.fontSize.sm,
            fontWeight: theme.fontWeight.normal,
          }
        ]} numberOfLines={2}>
          {item.message}
        </Text>
        
        <Text style={[
          styles.notificationTime,
          {
            color: theme.colors.textLight,
            fontSize: theme.fontSize.xs,
            fontWeight: theme.fontWeight.normal,
          }
        ]}>
          {formatTime(item.createdAt)}
        </Text>
      </View>
      
      {!item.read && (
        <View style={[styles.unreadDot, { backgroundColor: theme.colors.accent }]} />
      )}
    </TouchableOpacity>
  );

  return (
    <>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={[styles.bellContainer, style]}
      >
        <Ionicons name="notifications" size={size} color={theme.colors.text} />
        {unreadCount > 0 && (
          <View style={[styles.badge, { backgroundColor: theme.colors.danger }]}>
            <Text style={[styles.badgeText, { color: 'white' }]}>
              {unreadCount > 9 ? '9+' : unreadCount.toString()}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.overlay}>
          <LinearGradient
            colors={theme.colors.profileGradient}
            style={[styles.modalContent, {
              borderColor: theme.colors.border,
              shadowColor: theme.colors.boxShadow
            }]}
          >
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={[
                styles.modalTitle,
                {
                  color: theme.colors.text,
                  fontSize: theme.fontSize.xl,
                  fontWeight: theme.fontWeight.medium,
                }
              ]}>
                Notifications
              </Text>
              
              <View style={styles.modalActions}>
                {unreadCount > 0 && (
                  <TouchableOpacity
                    onPress={handleMarkAllRead}
                    style={[styles.markAllButton, { backgroundColor: theme.colors.buttonLight }]}
                  >
                    <Text style={[
                      styles.markAllText,
                      {
                        color: theme.colors.text,
                        fontSize: theme.fontSize.sm,
                        fontWeight: theme.fontWeight.normal,
                      }
                    ]}>
                      Mark all read
                    </Text>
                  </TouchableOpacity>
                )}
                
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={[styles.closeButton, { backgroundColor: theme.colors.buttonLight }]}
                >
                  <Ionicons name="close" size={20} color={theme.colors.text} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Notifications List */}
            <View style={styles.notificationsList}>
              {notifications.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Ionicons
                    name="notifications-off"
                    size={48}
                    color={theme.colors.textLight}
                    style={styles.emptyIcon}
                  />
                  <Text style={[
                    styles.emptyText,
                    {
                      color: theme.colors.textLight,
                      fontSize: theme.fontSize.md,
                      fontWeight: theme.fontWeight.normal,
                    }
                  ]}>
                    No notifications yet
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={notifications}
                  renderItem={renderNotificationItem}
                  keyExtractor={(item) => item._id}
                  showsVerticalScrollIndicator={false}
                  style={styles.list}
                />
              )}
            </View>
          </LinearGradient>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  bellContainer: {
    position: 'relative',
    padding: 4,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 12,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    borderRadius: 10,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    letterSpacing: 0.5,
  },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  markAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 5,
  },
  markAllText: {
    letterSpacing: 0.5,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationsList: {
    flex: 1,
    minHeight: 200,
  },
  list: {
    flex: 1,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  notificationIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  notificationMessage: {
    letterSpacing: 0.5,
    lineHeight: 18,
    marginBottom: 4,
  },
  notificationTime: {
    letterSpacing: 0.5,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 8,
    marginTop: 6,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyText: {
    letterSpacing: 0.5,
  },
});

export default NotificationBell;