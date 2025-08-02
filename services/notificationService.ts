import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { userAPI } from './api';

const NOTIFICATION_SETTINGS_KEY = 'notification_settings';
const PUSH_TOKEN_KEY = 'push_token';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export interface NotificationSettings {
  workoutReminders: boolean;
  teamActivity: boolean;
  achievements: boolean;
  dailyMotivation: boolean;
  restDayReminders: boolean;
  scheduleTime: string; // HH:MM format
  reminderDays: number[]; // 0-6 (Sunday-Saturday)
}

const defaultSettings: NotificationSettings = {
  workoutReminders: true,
  teamActivity: true,
  achievements: true,
  dailyMotivation: false,
  restDayReminders: true,
  scheduleTime: '18:00',
  reminderDays: [1, 3, 5], // Monday, Wednesday, Friday
};

export class NotificationService {
  private static instance: NotificationService;
  private settings: NotificationSettings = defaultSettings;
  private pushToken: string | null = null;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async initialize(): Promise<void> {
    try {
      // Load saved settings
      await this.loadSettings();
      
      // Register for push notifications
      await this.registerForPushNotifications();
      
      // Set up notification listeners
      this.setupNotificationListeners();
      
      // Schedule any pending notifications
      await this.scheduleWorkoutReminders();
      
    } catch (error) {
      console.error('Error initializing notification service:', error);
    }
  }

  private async loadSettings(): Promise<void> {
    try {
      const savedSettings = await AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY);
      if (savedSettings) {
        this.settings = { ...defaultSettings, ...JSON.parse(savedSettings) };
      }
    } catch (error) {
      console.error('Error loading notification settings:', error);
    }
  }

  async updateSettings(newSettings: Partial<NotificationSettings>): Promise<void> {
    try {
      this.settings = { ...this.settings, ...newSettings };
      await AsyncStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(this.settings));
      
      // Reschedule workout reminders with new settings
      if (newSettings.workoutReminders !== undefined || 
          newSettings.scheduleTime || 
          newSettings.reminderDays) {
        await this.scheduleWorkoutReminders();
      }
    } catch (error) {
      console.error('Error updating notification settings:', error);
    }
  }

  getSettings(): NotificationSettings {
    return { ...this.settings };
  }

  private async registerForPushNotifications(): Promise<string | null> {
    try {
      if (!Device.isDevice) {
        console.log('Push notifications only work on physical devices');
        return null;
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Permission not granted for push notifications');
        return null;
      }

      // Get push token
      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      if (!projectId) {
        console.error('No project ID found for push notifications');
        return null;
      }

      const token = await Notifications.getExpoPushTokenAsync({ projectId });
      this.pushToken = token.data;
      
      // Save token locally
      await AsyncStorage.setItem(PUSH_TOKEN_KEY, this.pushToken);
      
      // Send token to backend
      try {
        await userAPI.updatePushToken(this.pushToken);
      } catch (error) {
        console.error('Error sending push token to server:', error);
      }

      return this.pushToken;
    } catch (error) {
      console.error('Error registering for push notifications:', error);
      return null;
    }
  }

  private setupNotificationListeners(): void {
    // Handle notification received while app is foregrounded
    Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
    });

    // Handle notification tapped
    Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification tapped:', response);
      this.handleNotificationTap(response.notification);
    });
  }

  private handleNotificationTap(notification: Notifications.Notification): void {
    const data = notification.request.content.data;
    
    switch (data?.type) {
      case 'workout_reminder':
        // Navigate to workout logging screen
        break;
      case 'team_activity':
        // Navigate to team/social screen
        break;
      case 'achievement':
        // Navigate to profile/achievements screen
        break;
      default:
        console.log('Unknown notification type:', data?.type);
    }
  }

  // Workout Reminder Notifications
  async scheduleWorkoutReminders(): Promise<void> {
    try {
      // Cancel existing workout reminders
      await this.cancelNotificationsByType('workout_reminder');

      if (!this.settings.workoutReminders) {
        return;
      }

      const [hours, minutes] = this.settings.scheduleTime.split(':').map(Number);

      for (const dayOfWeek of this.settings.reminderDays) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '💪 Time to Work Out!',
            body: 'Your scheduled workout time is here. Let\'s crush those goals!',
            data: { type: 'workout_reminder', dayOfWeek },
            sound: 'default',
          },
          trigger: {
            weekday: dayOfWeek === 0 ? 7 : dayOfWeek, // Expo uses 1-7 for Sunday-Saturday
            hour: hours,
            minute: minutes,
            repeats: true,
          },
        });
      }

      console.log('Workout reminders scheduled for days:', this.settings.reminderDays);
    } catch (error) {
      console.error('Error scheduling workout reminders:', error);
    }
  }

  async sendWorkoutCompletionCelebration(workoutName: string, duration: number): Promise<void> {
    if (!this.settings.achievements) return;

    try {
      const durationMinutes = Math.floor(duration / 60);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎉 Workout Complete!',
          body: `Great job completing "${workoutName}" in ${durationMinutes} minutes!`,
          data: { type: 'achievement', subtype: 'workout_complete' },
          sound: 'default',
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Error sending workout completion notification:', error);
    }
  }

  async sendStreakAchievement(streakDays: number): Promise<void> {
    if (!this.settings.achievements) return;

    try {
      let title = '🔥 Streak Achievement!';
      let body = `Amazing! You've worked out ${streakDays} days in a row!`;

      if (streakDays === 7) {
        title = '🌟 Week Streak!';
        body = `Incredible! You've completed a full week of workouts!`;
      } else if (streakDays === 30) {
        title = '🏆 Monthly Champion!';
        body = 'Outstanding! 30 days of consistent workouts!';
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: { type: 'achievement', subtype: 'streak', days: streakDays },
          sound: 'default',
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Error sending streak achievement notification:', error);
    }
  }

  async sendPersonalRecord(exerciseName: string, newRecord: string): Promise<void> {
    if (!this.settings.achievements) return;

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚀 New Personal Record!',
          body: `You just hit a new PR on ${exerciseName}: ${newRecord}!`,
          data: { type: 'achievement', subtype: 'personal_record', exercise: exerciseName },
          sound: 'default',
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Error sending PR notification:', error);
    }
  }

  // Team Activity Notifications
  async sendTeamActivityNotification(
    userName: string, 
    activity: string, 
    teamName: string
  ): Promise<void> {
    if (!this.settings.teamActivity) return;

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `👥 ${teamName} Activity`,
          body: `${userName} ${activity}`,
          data: { type: 'team_activity', teamName, userName },
          sound: 'default',
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Error sending team activity notification:', error);
    }
  }

  // Rest Day Reminders
  async scheduleRestDayReminder(): Promise<void> {
    if (!this.settings.restDayReminders) return;

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '😌 Rest Day Reminder',
          body: 'Remember to take rest days for recovery. Your muscles grow during rest!',
          data: { type: 'rest_day_reminder' },
        },
        trigger: {
          seconds: 24 * 60 * 60, // 24 hours from now
        },
      });
    } catch (error) {
      console.error('Error scheduling rest day reminder:', error);
    }
  }

  // Daily Motivation
  async scheduleDailyMotivation(): Promise<void> {
    if (!this.settings.dailyMotivation) return;

    const motivationalMessages = [
      'Every workout counts. You\'re building a stronger you!',
      'Progress, not perfection. Keep moving forward!',
      'Your only competition is who you were yesterday.',
      'Consistency is the key to transformation.',
      'Strong is the new beautiful. Keep pushing!',
      'The hardest part is showing up. You\'ve got this!',
      'Your future self will thank you for today\'s effort.',
    ];

    try {
      const randomMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '💪 Daily Motivation',
          body: randomMessage,
          data: { type: 'daily_motivation' },
        },
        trigger: {
          hour: 8, // 8 AM
          minute: 0,
          repeats: true,
        },
      });
    } catch (error) {
      console.error('Error scheduling daily motivation:', error);
    }
  }

  // Utility Methods
  private async cancelNotificationsByType(type: string): Promise<void> {
    try {
      const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
      const typeNotifications = scheduledNotifications.filter(
        notification => notification.content.data?.type === type
      );

      for (const notification of typeNotifications) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    } catch (error) {
      console.error(`Error canceling ${type} notifications:`, error);
    }
  }

  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('All notifications canceled');
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  }

  async getScheduledNotificationsCount(): Promise<number> {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      return notifications.length;
    } catch (error) {
      console.error('Error getting scheduled notifications count:', error);
      return 0;
    }
  }

  getPushToken(): string | null {
    return this.pushToken;
  }

  // Badge Management
  async setBadgeCount(count: number): Promise<void> {
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (error) {
      console.error('Error setting badge count:', error);
    }
  }

  async clearBadge(): Promise<void> {
    try {
      await Notifications.setBadgeCountAsync(0);
    } catch (error) {
      console.error('Error clearing badge:', error);
    }
  }
}

export default NotificationService.getInstance();