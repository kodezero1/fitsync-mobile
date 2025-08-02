import { Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WorkoutLogItem } from '../types';

// Note: This is a basic implementation. For production, you would use:
// - expo-apple-healthkit for iOS Apple Health integration
// - react-native-google-fit for Android Google Fit integration

const HEALTH_PERMISSIONS_KEY = 'health_permissions';
const HEALTH_SYNC_ENABLED_KEY = 'health_sync_enabled';

export interface HealthData {
  steps?: number;
  distance?: number; // in meters
  calories?: number;
  heartRate?: number;
  workoutDuration?: number; // in seconds
  activeEnergyBurned?: number;
  weight?: number; // in kg
  bodyFat?: number; // percentage
}

export interface HealthPermissions {
  read: string[];
  write: string[];
}

const defaultPermissions: HealthPermissions = {
  read: [
    'steps',
    'distance',
    'heartRate',
    'activeEnergyBurned',
    'weight',
    'bodyFat',
  ],
  write: [
    'workouts',
    'activeEnergyBurned',
    'distanceWalkingRunning',
  ],
};

export class HealthService {
  private static instance: HealthService;
  private isInitialized = false;
  private hasPermissions = false;
  private syncEnabled = false;

  static getInstance(): HealthService {
    if (!HealthService.instance) {
      HealthService.instance = new HealthService();
    }
    return HealthService.instance;
  }

  async initialize(): Promise<void> {
    try {
      // Load saved settings
      const syncEnabled = await AsyncStorage.getItem(HEALTH_SYNC_ENABLED_KEY);
      this.syncEnabled = syncEnabled === 'true';
      
      // Check if health integration is available on this platform
      if (!this.isHealthKitAvailable()) {
        console.log('Health integration not available on this platform');
        return;
      }

      this.isInitialized = true;
      console.log('Health service initialized');
    } catch (error) {
      console.error('Error initializing health service:', error);
    }
  }

  private isHealthKitAvailable(): boolean {
    // In a real implementation, this would check if HealthKit (iOS) or Google Fit (Android) is available
    return Platform.OS === 'ios' || Platform.OS === 'android';
  }

  async requestPermissions(): Promise<boolean> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.isHealthKitAvailable()) {
      Alert.alert(
        'Health Integration Unavailable',
        'Health app integration is not available on this device.'
      );
      return false;
    }

    try {
      // In a real implementation, this would request actual permissions
      // For now, we'll simulate the permission request
      
      Alert.alert(
        'Health App Permissions',
        'FitSync would like to read and write workout data to your Health app. This allows you to sync your workouts and track your progress across all your health apps.',
        [
          {
            text: 'Don\'t Allow',
            style: 'cancel',
            onPress: () => {
              this.hasPermissions = false;
            },
          },
          {
            text: 'Allow',
            onPress: async () => {
              this.hasPermissions = true;
              await AsyncStorage.setItem(HEALTH_PERMISSIONS_KEY, 'granted');
              console.log('Health permissions granted');
            },
          },
        ]
      );

      return this.hasPermissions;
    } catch (error) {
      console.error('Error requesting health permissions:', error);
      return false;
    }
  }

  async enableSync(enabled: boolean): Promise<void> {
    try {
      this.syncEnabled = enabled;
      await AsyncStorage.setItem(HEALTH_SYNC_ENABLED_KEY, enabled.toString());
      
      if (enabled && !this.hasPermissions) {
        await this.requestPermissions();
      }
    } catch (error) {
      console.error('Error enabling health sync:', error);
    }
  }

  isSyncEnabled(): boolean {
    return this.syncEnabled && this.hasPermissions;
  }

  // Workout Data Export
  async exportWorkout(workoutLogItem: WorkoutLogItem): Promise<boolean> {
    if (!this.isSyncEnabled()) {
      return false;
    }

    try {
      // Calculate workout metrics
      const startTime = new Date(workoutLogItem.startedAt!);
      const endTime = workoutLogItem.completedAt 
        ? new Date(workoutLogItem.completedAt)
        : new Date(startTime.getTime() + (workoutLogItem.duration || 0) * 1000);

      const workoutData = {
        activityType: this.getHealthKitActivityType(workoutLogItem),
        startDate: startTime,
        endDate: endTime,
        duration: workoutLogItem.duration || 0,
        totalEnergyBurned: this.estimateCalories(workoutLogItem),
        metadata: {
          workoutName: workoutLogItem.workoutName,
          exerciseCount: workoutLogItem.exerciseData.length,
          appName: 'FitSync',
        },
      };

      // In a real implementation, this would write to HealthKit/Google Fit
      console.log('Exporting workout to health app:', workoutData);
      
      // Simulate successful export
      return true;
    } catch (error) {
      console.error('Error exporting workout to health app:', error);
      return false;
    }
  }

  private getHealthKitActivityType(workoutLogItem: WorkoutLogItem): string {
    // Map workout type to HealthKit activity types
    const workoutName = workoutLogItem.workoutName.toLowerCase();
    
    if (workoutName.includes('cardio') || workoutName.includes('running')) {
      return 'running';
    } else if (workoutName.includes('cycling') || workoutName.includes('bike')) {
      return 'cycling';
    } else if (workoutName.includes('swimming')) {
      return 'swimming';
    } else if (workoutName.includes('yoga')) {
      return 'yoga';
    } else {
      return 'traditionalStrengthTraining'; // Default for weight training
    }
  }

  private estimateCalories(workoutLogItem: WorkoutLogItem): number {
    // Simple calorie estimation based on workout duration and exercise count
    const duration = workoutLogItem.duration || 0; // in seconds
    const exerciseCount = workoutLogItem.exerciseData.length;
    
    // Rough estimate: 5-8 calories per minute for strength training
    const caloriesPerMinute = 6;
    const minutes = duration / 60;
    
    return Math.round(minutes * caloriesPerMinute * (1 + exerciseCount * 0.1));
  }

  // Health Data Import
  async importHealthData(dataTypes: string[], startDate: Date, endDate: Date): Promise<HealthData | null> {
    if (!this.isSyncEnabled()) {
      return null;
    }

    try {
      // In a real implementation, this would read from HealthKit/Google Fit
      console.log('Importing health data:', { dataTypes, startDate, endDate });
      
      // Simulate health data
      const mockData: HealthData = {
        steps: Math.floor(Math.random() * 10000) + 5000,
        distance: Math.floor(Math.random() * 5000) + 2000, // meters
        calories: Math.floor(Math.random() * 500) + 200,
        heartRate: Math.floor(Math.random() * 40) + 60,
        weight: 70 + Math.random() * 20, // kg
        bodyFat: 10 + Math.random() * 20, // percentage
      };

      return mockData;
    } catch (error) {
      console.error('Error importing health data:', error);
      return null;
    }
  }

  // Body Measurements
  async saveBodyMeasurement(type: 'weight' | 'bodyFat' | 'muscleMass', value: number, date: Date = new Date()): Promise<boolean> {
    if (!this.isSyncEnabled()) {
      return false;
    }

    try {
      // In a real implementation, this would write to HealthKit/Google Fit
      console.log('Saving body measurement:', { type, value, date });
      
      // Simulate successful save
      return true;
    } catch (error) {
      console.error('Error saving body measurement:', error);
      return false;
    }
  }

  async getBodyMeasurements(type: 'weight' | 'bodyFat' | 'muscleMass', limit: number = 30): Promise<Array<{ value: number; date: Date }> | null> {
    if (!this.isSyncEnabled()) {
      return null;
    }

    try {
      // In a real implementation, this would read from HealthKit/Google Fit
      console.log('Getting body measurements:', { type, limit });
      
      // Simulate measurement data
      const measurements = [];
      for (let i = 0; i < Math.min(limit, 10); i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        let value = 70; // Default weight
        if (type === 'bodyFat') value = 15;
        if (type === 'muscleMass') value = 35;
        
        measurements.push({
          value: value + Math.random() * 5 - 2.5,
          date,
        });
      }

      return measurements;
    } catch (error) {
      console.error('Error getting body measurements:', error);
      return null;
    }
  }

  // Activity Rings (Apple Watch style)
  async getActivityRings(date: Date = new Date()): Promise<{
    move: { current: number; goal: number };
    exercise: { current: number; goal: number };
    stand: { current: number; goal: number };
  } | null> {
    if (!this.isSyncEnabled()) {
      return null;
    }

    try {
      // Simulate activity ring data
      return {
        move: {
          current: Math.floor(Math.random() * 400) + 100,
          goal: 400,
        },
        exercise: {
          current: Math.floor(Math.random() * 30) + 5,
          goal: 30,
        },
        stand: {
          current: Math.floor(Math.random() * 12) + 3,
          goal: 12,
        },
      };
    } catch (error) {
      console.error('Error getting activity rings:', error);
      return null;
    }
  }

  // Utility Methods
  async checkPermissions(): Promise<boolean> {
    try {
      const permissions = await AsyncStorage.getItem(HEALTH_PERMISSIONS_KEY);
      this.hasPermissions = permissions === 'granted';
      return this.hasPermissions;
    } catch (error) {
      console.error('Error checking health permissions:', error);
      return false;
    }
  }

  async revokePermissions(): Promise<void> {
    try {
      this.hasPermissions = false;
      this.syncEnabled = false;
      await AsyncStorage.removeItem(HEALTH_PERMISSIONS_KEY);
      await AsyncStorage.removeItem(HEALTH_SYNC_ENABLED_KEY);
    } catch (error) {
      console.error('Error revoking health permissions:', error);
    }
  }

  isAvailable(): boolean {
    return this.isHealthKitAvailable();
  }

  getStatus(): {
    available: boolean;
    initialized: boolean;
    hasPermissions: boolean;
    syncEnabled: boolean;
  } {
    return {
      available: this.isHealthKitAvailable(),
      initialized: this.isInitialized,
      hasPermissions: this.hasPermissions,
      syncEnabled: this.syncEnabled,
    };
  }
}

export default HealthService.getInstance();