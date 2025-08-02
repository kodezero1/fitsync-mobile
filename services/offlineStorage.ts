import AsyncStorage from '@react-native-async-storage/async-storage';
import { WorkoutLogItem, Exercise } from '../types';

const OFFLINE_WORKOUT_LOG_KEY = 'offline_workout_log';
const OFFLINE_EXERCISES_KEY = 'offline_exercises';
const OFFLINE_SYNC_QUEUE_KEY = 'offline_sync_queue';

interface OfflineWorkoutLogItem extends WorkoutLogItem {
  isOffline: true;
  createdOffline: string;
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
}

interface SyncQueueItem {
  id: string;
  type: 'workoutLog' | 'exercise';
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: string;
  retryCount: number;
  date?: string; // For workout log items
}

class OfflineStorageService {
  // Workout Log offline operations
  static async saveWorkoutLogItem(date: string, workoutLogItem: WorkoutLogItem): Promise<void> {
    try {
      const offlineWorkoutLog = await this.getOfflineWorkoutLog();
      
      const offlineLogItem: OfflineWorkoutLogItem = {
        ...workoutLogItem,
        isOffline: true,
        createdOffline: new Date().toISOString(),
        syncStatus: 'pending',
      };

      offlineWorkoutLog[date] = offlineLogItem;
      
      await AsyncStorage.setItem(OFFLINE_WORKOUT_LOG_KEY, JSON.stringify(offlineWorkoutLog));
      
      // Add to sync queue
      await this.addToSyncQueue({
        id: `${date}_workoutLog`,
        type: 'workoutLog',
        action: 'update',
        data: offlineLogItem,
        date: date,
        timestamp: new Date().toISOString(),
        retryCount: 0,
      });
    } catch (error) {
      console.error('Error saving offline workout log item:', error);
      throw error;
    }
  }

  static async getOfflineWorkoutLog(): Promise<{ [date: string]: OfflineWorkoutLogItem }> {
    try {
      const workoutLogJson = await AsyncStorage.getItem(OFFLINE_WORKOUT_LOG_KEY);
      return workoutLogJson ? JSON.parse(workoutLogJson) : {};
    } catch (error) {
      console.error('Error getting offline workout log:', error);
      return {};
    }
  }

  static async getWorkoutLogItem(date: string): Promise<OfflineWorkoutLogItem | null> {
    try {
      const offlineWorkoutLog = await this.getOfflineWorkoutLog();
      return offlineWorkoutLog[date] || null;
    } catch (error) {
      console.error('Error getting workout log item:', error);
      return null;
    }
  }

  static async deleteWorkoutLogItem(date: string): Promise<void> {
    try {
      const offlineWorkoutLog = await this.getOfflineWorkoutLog();
      delete offlineWorkoutLog[date];
      
      await AsyncStorage.setItem(OFFLINE_WORKOUT_LOG_KEY, JSON.stringify(offlineWorkoutLog));

      // Add to sync queue
      await this.addToSyncQueue({
        id: `${date}_workoutLog`,
        type: 'workoutLog',
        action: 'delete',
        data: { date },
        date: date,
        timestamp: new Date().toISOString(),
        retryCount: 0,
      });
    } catch (error) {
      console.error('Error deleting offline workout log item:', error);
      throw error;
    }
  }

  // Exercise offline operations
  static async saveOfflineExercise(exercise: Partial<Exercise>): Promise<string> {
    try {
      const offlineExercise = {
        ...exercise,
        _id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        isOffline: true,
        createdOffline: new Date().toISOString(),
        syncStatus: 'pending',
      };

      const existingExercises = await this.getOfflineExercises();
      const updatedExercises = [...existingExercises, offlineExercise];
      
      await AsyncStorage.setItem(OFFLINE_EXERCISES_KEY, JSON.stringify(updatedExercises));
      
      // Add to sync queue
      await this.addToSyncQueue({
        id: offlineExercise._id,
        type: 'exercise',
        action: 'create',
        data: offlineExercise,
        timestamp: new Date().toISOString(),
        retryCount: 0,
      });

      return offlineExercise._id;
    } catch (error) {
      console.error('Error saving offline exercise:', error);
      throw error;
    }
  }

  static async getOfflineExercises(): Promise<Exercise[]> {
    try {
      const exercisesJson = await AsyncStorage.getItem(OFFLINE_EXERCISES_KEY);
      return exercisesJson ? JSON.parse(exercisesJson) : [];
    } catch (error) {
      console.error('Error getting offline exercises:', error);
      return [];
    }
  }

  // Sync queue management
  private static async addToSyncQueue(item: SyncQueueItem): Promise<void> {
    try {
      const existingQueue = await this.getSyncQueue();
      
      // Check if item already exists (update existing item)
      const existingIndex = existingQueue.findIndex(queueItem => queueItem.id === item.id);
      
      if (existingIndex >= 0) {
        existingQueue[existingIndex] = item;
      } else {
        existingQueue.push(item);
      }
      
      await AsyncStorage.setItem(OFFLINE_SYNC_QUEUE_KEY, JSON.stringify(existingQueue));
    } catch (error) {
      console.error('Error adding to sync queue:', error);
    }
  }

  static async getSyncQueue(): Promise<SyncQueueItem[]> {
    try {
      const queueJson = await AsyncStorage.getItem(OFFLINE_SYNC_QUEUE_KEY);
      return queueJson ? JSON.parse(queueJson) : [];
    } catch (error) {
      console.error('Error getting sync queue:', error);
      return [];
    }
  }

  static async removeSyncQueueItem(itemId: string): Promise<void> {
    try {
      const existingQueue = await this.getSyncQueue();
      const filteredQueue = existingQueue.filter(item => item.id !== itemId);
      await AsyncStorage.setItem(OFFLINE_SYNC_QUEUE_KEY, JSON.stringify(filteredQueue));
    } catch (error) {
      console.error('Error removing sync queue item:', error);
    }
  }

  static async updateSyncQueueItemStatus(itemId: string, status: OfflineWorkoutLogItem['syncStatus']): Promise<void> {
    try {
      // Update workout log sync status
      const offlineWorkoutLog = await this.getOfflineWorkoutLog();
      
      Object.keys(offlineWorkoutLog).forEach(date => {
        if (`${date}_workoutLog` === itemId) {
          offlineWorkoutLog[date].syncStatus = status;
        }
      });
      
      await AsyncStorage.setItem(OFFLINE_WORKOUT_LOG_KEY, JSON.stringify(offlineWorkoutLog));
    } catch (error) {
      console.error('Error updating sync status:', error);
    }
  }

  // Network connectivity and sync management
  static async getPendingSyncCount(): Promise<number> {
    try {
      const queue = await this.getSyncQueue();
      return queue.length;
    } catch (error) {
      return 0;
    }
  }

  static async clearAllOfflineData(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.removeItem(OFFLINE_WORKOUT_LOG_KEY),
        AsyncStorage.removeItem(OFFLINE_EXERCISES_KEY),
        AsyncStorage.removeItem(OFFLINE_SYNC_QUEUE_KEY),
      ]);
    } catch (error) {
      console.error('Error clearing offline data:', error);
    }
  }

  // Get combined workout log (online + offline)
  static async getCombinedWorkoutLog(onlineWorkoutLog: { [date: string]: WorkoutLogItem } = {}): Promise<{ [date: string]: WorkoutLogItem }> {
    try {
      const offlineWorkoutLog = await this.getOfflineWorkoutLog();
      
      // Merge online and offline data, with offline taking precedence for conflicts
      const combinedLog = { ...onlineWorkoutLog };
      
      Object.keys(offlineWorkoutLog).forEach(date => {
        combinedLog[date] = offlineWorkoutLog[date];
      });

      return combinedLog;
    } catch (error) {
      console.error('Error getting combined workout log:', error);
      return onlineWorkoutLog;
    }
  }

  // Get combined exercises (online + offline)
  static async getAllExercises(onlineExercises: Exercise[] = []): Promise<Exercise[]> {
    try {
      const offlineExercises = await this.getOfflineExercises();
      
      // Remove duplicates and merge
      const combinedExercises = [...onlineExercises];
      
      offlineExercises.forEach(offlineExercise => {
        const exists = combinedExercises.find(e => e._id === offlineExercise._id);
        if (!exists) {
          combinedExercises.push(offlineExercise);
        }
      });

      return combinedExercises.sort((a, b) => a.name.localeCompare(b.name));
    } catch (error) {
      console.error('Error getting all exercises:', error);
      return onlineExercises;
    }
  }

  // Check if device is offline
  static async hasOfflineData(): Promise<boolean> {
    try {
      const [workoutLog, exercises, syncQueue] = await Promise.all([
        this.getOfflineWorkoutLog(),
        this.getOfflineExercises(),
        this.getSyncQueue(),
      ]);
      
      return Object.keys(workoutLog).length > 0 || exercises.length > 0 || syncQueue.length > 0;
    } catch (error) {
      return false;
    }
  }

  // Cache management for exercises
  static async cacheExercises(exercises: Exercise[]): Promise<void> {
    try {
      const exercisesWithCacheInfo = exercises.map(exercise => ({
        ...exercise,
        cachedAt: new Date().toISOString(),
      }));
      
      await AsyncStorage.setItem(OFFLINE_EXERCISES_KEY, JSON.stringify(exercisesWithCacheInfo));
    } catch (error) {
      console.error('Error caching exercises:', error);
    }
  }

  static async isCacheExpired(maxAgeHours: number = 24): Promise<boolean> {
    try {
      const exercises = await this.getOfflineExercises();
      if (exercises.length === 0) return true;

      const firstExercise = exercises[0] as any;
      if (!firstExercise.cachedAt) return true;

      const cacheTime = new Date(firstExercise.cachedAt).getTime();
      const now = new Date().getTime();
      const ageHours = (now - cacheTime) / (1000 * 60 * 60);

      return ageHours > maxAgeHours;
    } catch (error) {
      console.error('Error checking cache expiry:', error);
      return true;
    }
  }

  // Enhanced sync statistics
  static async getSyncStatistics(): Promise<{
    pendingItems: number;
    failedItems: number;
    totalCachedExercises: number;
    totalOfflineWorkouts: number;
    cacheAge: number | null;
  }> {
    try {
      const [syncQueue, offlineWorkouts, offlineExercises] = await Promise.all([
        this.getSyncQueue(),
        this.getOfflineWorkoutLog(),
        this.getOfflineExercises(),
      ]);

      const failedItems = syncQueue.filter(item => item.retryCount >= 3).length;
      const pendingItems = syncQueue.filter(item => item.retryCount < 3).length;

      let cacheAge: number | null = null;
      if (offlineExercises.length > 0) {
        const firstExercise = offlineExercises[0] as any;
        if (firstExercise.cachedAt) {
          const cacheTime = new Date(firstExercise.cachedAt).getTime();
          const now = new Date().getTime();
          cacheAge = Math.floor((now - cacheTime) / (1000 * 60 * 60)); // hours
        }
      }

      return {
        pendingItems,
        failedItems,
        totalCachedExercises: offlineExercises.length,
        totalOfflineWorkouts: Object.keys(offlineWorkouts).length,
        cacheAge,
      };
    } catch (error) {
      console.error('Error getting sync statistics:', error);
      return {
        pendingItems: 0,
        failedItems: 0,
        totalCachedExercises: 0,
        totalOfflineWorkouts: 0,
        cacheAge: null,
      };
    }
  }
}

export default OfflineStorageService;