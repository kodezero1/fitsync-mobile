import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { Toggle, Modal } from '../index';
import NotificationService, { NotificationSettings } from '../../services/notificationService';

interface NotificationSettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

const timeOptions = [
  { label: '6:00 AM', value: '06:00' },
  { label: '7:00 AM', value: '07:00' },
  { label: '8:00 AM', value: '08:00' },
  { label: '12:00 PM', value: '12:00' },
  { label: '5:00 PM', value: '17:00' },
  { label: '6:00 PM', value: '18:00' },
  { label: '7:00 PM', value: '19:00' },
  { label: '8:00 PM', value: '20:00' },
];

const dayOptions = [
  { label: 'Sunday', value: 0 },
  { label: 'Monday', value: 1 },
  { label: 'Tuesday', value: 2 },
  { label: 'Wednesday', value: 3 },
  { label: 'Thursday', value: 4 },
  { label: 'Friday', value: 5 },
  { label: 'Saturday', value: 6 },
];

const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  visible,
  onClose,
}) => {
  const { theme } = useTheme();
  const [settings, setSettings] = useState<NotificationSettings>(NotificationService.getSettings());
  const [showTimeSelector, setShowTimeSelector] = useState(false);
  const [scheduledCount, setScheduledCount] = useState(0);

  useEffect(() => {
    if (visible) {
      loadScheduledCount();
    }
  }, [visible]);

  const loadScheduledCount = async () => {
    const count = await NotificationService.getScheduledNotificationsCount();
    setScheduledCount(count);
  };

  const updateSetting = async (key: keyof NotificationSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    await NotificationService.updateSettings({ [key]: value });
    
    if (key === 'workoutReminders' || key === 'scheduleTime' || key === 'reminderDays') {
      // Reload count after scheduling changes
      setTimeout(loadScheduledCount, 500);
    }
  };

  const toggleReminderDay = (day: number) => {
    const newDays = settings.reminderDays.includes(day)
      ? settings.reminderDays.filter(d => d !== day)
      : [...settings.reminderDays, day].sort();
    
    updateSetting('reminderDays', newDays);
  };

  const handleClearAllNotifications = () => {
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to cancel all scheduled notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await NotificationService.cancelAllNotifications();
            setScheduledCount(0);
          },
        },
      ]
    );
  };

  const renderTimeSelector = () => (
    <Modal
      visible={showTimeSelector}
      onClose={() => setShowTimeSelector(false)}
      title="Reminder Time"
    >
      <ScrollView style={styles.timeSelector}>
        {timeOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.timeOption,
              { backgroundColor: theme.colors.surface },
              settings.scheduleTime === option.value && { backgroundColor: theme.colors.accent + '20' }
            ]}
            onPress={() => {
              updateSetting('scheduleTime', option.value);
              setShowTimeSelector(false);
            }}
          >
            <Text style={[
              styles.timeOptionText,
              { color: settings.scheduleTime === option.value ? theme.colors.accent : theme.colors.text }
            ]}>
              {option.label}
            </Text>
            {settings.scheduleTime === option.value && (
              <Ionicons name="checkmark" size={20} color={theme.colors.accent} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </Modal>
  );

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title="Notification Settings"
      size="large"
    >
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Notification Types */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Notification Types
          </Text>
          
          <View style={[styles.settingItem, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>
                Workout Reminders
              </Text>
              <Text style={[styles.settingDescription, { color: theme.colors.textLight }]}>
                Get reminded when it's time to work out
              </Text>
            </View>
            <Toggle
              value={settings.workoutReminders}
              onChange={(value) => updateSetting('workoutReminders', value)}
            />
          </View>

          <View style={[styles.settingItem, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>
                Team Activity
              </Text>
              <Text style={[styles.settingDescription, { color: theme.colors.textLight }]}>
                Notifications when team members are active
              </Text>
            </View>
            <Toggle
              value={settings.teamActivity}
              onChange={(value) => updateSetting('teamActivity', value)}
            />
          </View>

          <View style={[styles.settingItem, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>
                Achievements
              </Text>
              <Text style={[styles.settingDescription, { color: theme.colors.textLight }]}>
                Celebrate your progress and milestones
              </Text>
            </View>
            <Toggle
              value={settings.achievements}
              onChange={(value) => updateSetting('achievements', value)}
            />
          </View>

          <View style={[styles.settingItem, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>
                Daily Motivation
              </Text>
              <Text style={[styles.settingDescription, { color: theme.colors.textLight }]}>
                Motivational messages to keep you going
              </Text>
            </View>
            <Toggle
              value={settings.dailyMotivation}
              onChange={(value) => updateSetting('dailyMotivation', value)}
            />
          </View>

          <View style={[styles.settingItem, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>
                Rest Day Reminders
              </Text>
              <Text style={[styles.settingDescription, { color: theme.colors.textLight }]}>
                Reminders about the importance of recovery
              </Text>
            </View>
            <Toggle
              value={settings.restDayReminders}
              onChange={(value) => updateSetting('restDayReminders', value)}
            />
          </View>
        </View>

        {/* Workout Reminder Schedule */}
        {settings.workoutReminders && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Workout Reminder Schedule
            </Text>

            {/* Time Selection */}
            <TouchableOpacity
              style={[styles.timeSelector, { backgroundColor: theme.colors.surface }]}
              onPress={() => setShowTimeSelector(true)}
            >
              <View>
                <Text style={[styles.settingLabel, { color: theme.colors.text }]}>
                  Reminder Time
                </Text>
                <Text style={[styles.selectedTime, { color: theme.colors.accent }]}>
                  {timeOptions.find(t => t.value === settings.scheduleTime)?.label || settings.scheduleTime}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
            </TouchableOpacity>

            {/* Days Selection */}
            <Text style={[styles.subsectionTitle, { color: theme.colors.text }]}>
              Reminder Days
            </Text>
            <View style={styles.daysContainer}>
              {dayOptions.map((day) => (
                <TouchableOpacity
                  key={day.value}
                  style={[
                    styles.dayChip,
                    { backgroundColor: theme.colors.surface },
                    settings.reminderDays.includes(day.value) && { 
                      backgroundColor: theme.colors.accent,
                    }
                  ]}
                  onPress={() => toggleReminderDay(day.value)}
                >
                  <Text style={[
                    styles.dayChipText,
                    { color: theme.colors.text },
                    settings.reminderDays.includes(day.value) && { 
                      color: theme.colors.accentText 
                    }
                  ]}>
                    {day.label.slice(0, 3)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Status Information */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Status
          </Text>
          
          <View style={[styles.statusItem, { backgroundColor: theme.colors.surface }]}>
            <Ionicons name="notifications" size={20} color={theme.colors.accent} />
            <Text style={[styles.statusText, { color: theme.colors.text }]}>
              {scheduledCount} scheduled notifications
            </Text>
          </View>

          <View style={[styles.statusItem, { backgroundColor: theme.colors.surface }]}>
            <Ionicons name="phone-portrait" size={20} color={theme.colors.accent} />
            <Text style={[styles.statusText, { color: theme.colors.text }]}>
              {NotificationService.getPushToken() ? 'Push notifications enabled' : 'Push notifications disabled'}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.danger }]}
            onPress={handleClearAllNotifications}
          >
            <Ionicons name="trash" size={20} color="white" />
            <Text style={styles.actionButtonText}>Clear All Notifications</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {renderTimeSelector()}
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 16,
    marginBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
  },
  timeSelector: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedTime: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 50,
    alignItems: 'center',
  },
  dayChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    marginLeft: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  timeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  timeOptionText: {
    fontSize: 16,
  },
});

export default NotificationSettingsModal;