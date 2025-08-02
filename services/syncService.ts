import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { userAPI, exerciseAPI } from './api';
import OfflineStorage from './offlineStorage';
import { WorkoutLogItem, Exercise } from '../types';

const SYNC_STATUS_KEY = 'sync_status';
const LAST_SYNC_KEY = 'last_sync_timestamp';

interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncAttempt: string | null;
  lastSuccessfulSync: string | null;
  pendingChanges: number;
  syncErrors: string[];
}

export class SyncService {
  private static instance: SyncService;
  private syncStatus: SyncStatus = {
    isOnline: false,
    isSyncing: false,
    lastSyncAttempt: null,
    lastSuccessfulSync: null,
    pendingChanges: 0,
    syncErrors: [],
  };
  private syncCallbacks: ((status: SyncStatus) => void)[] = [];
  private autoSyncInterval: NodeJS.Timeout | null = null;

  static getInstance(): SyncService {
    if (!SyncService.instance) {
      SyncService.instance = new SyncService();
    }
    return SyncService.instance;
  }

  async initialize(): Promise<void> {
    // Load last sync status
    try {
      const savedStatus = await AsyncStorage.getItem(SYNC_STATUS_KEY);
      if (savedStatus) {
        const parsed = JSON.parse(savedStatus);
        this.syncStatus = { ...this.syncStatus, ...parsed };
      }
    } catch (error) {
      console.error('Error loading sync status:', error);
    }

    // Set up network listener
    this.setupNetworkListener();

    // Set up automatic sync
    this.setupAutoSync();

    // Update pending changes count
    await this.updatePendingChangesCount();
  }

  private setupNetworkListener(): void {
    NetInfo.addEventListener(state => {
      const wasOnline = this.syncStatus.isOnline;
      this.syncStatus.isOnline = Boolean(state.isConnected && state.isInternetReachable);

      // If we just came online, trigger sync
      if (!wasOnline && this.syncStatus.isOnline) {
        console.log('Device came online, triggering sync...');
        this.triggerSync();
      }

      this.notifyStatusChange();
    });
  }

  private setupAutoSync(): void {
    // Sync every 5 minutes when online
    this.autoSyncInterval = setInterval(() => {
      if (this.syncStatus.isOnline && !this.syncStatus.isSyncing) {
        this.triggerSync();
      }
    }, 5 * 60 * 1000);
  }

  private async updatePendingChangesCount(): Promise<void> {
    try {
      const syncQueue = await OfflineStorage.getSyncQueue();
      this.syncStatus.pendingChanges = syncQueue.length;
      this.notifyStatusChange();
    } catch (error) {
      console.error('Error updating pending changes count:', error);
    }
  }

  async triggerSync(): Promise<boolean> {
    if (this.syncStatus.isSyncing || !this.syncStatus.isOnline) {
      return false;
    }

    this.syncStatus.isSyncing = true;
    this.syncStatus.lastSyncAttempt = new Date().toISOString();
    this.syncStatus.syncErrors = [];
    this.notifyStatusChange();

    try {
      const success = await this.performSync();
      
      if (success) {
        this.syncStatus.lastSuccessfulSync = new Date().toISOString();
        await AsyncStorage.setItem(LAST_SYNC_KEY, this.syncStatus.lastSuccessfulSync);
      }

      return success;
    } catch (error) {
      console.error('Sync failed:', error);
      this.syncStatus.syncErrors.push(error.message || 'Unknown sync error');
      return false;
    } finally {
      this.syncStatus.isSyncing = false;
      await this.updatePendingChangesCount();
      await this.saveSyncStatus();
      this.notifyStatusChange();
    }
  }

  private async performSync(): Promise<boolean> {
    let allSuccessful = true;

    try {
      // Get sync queue
      const syncQueue = await OfflineStorage.getSyncQueue();
      console.log(`Syncing ${syncQueue.length} items...`);

      // Process each item in the sync queue
      for (const item of syncQueue) {
        try {
          await this.processSyncItem(item);
          await OfflineStorage.removeSyncQueueItem(item.id);
        } catch (error) {
          console.error(`Failed to sync item ${item.id}:`, error);
          
          // Increment retry count
          item.retryCount++;
          
          // If we've retried too many times, remove from queue
          if (item.retryCount >= 3) {
            console.warn(`Removing item ${item.id} from sync queue after 3 failed attempts`);
            await OfflineStorage.removeSyncQueueItem(item.id);
            this.syncStatus.syncErrors.push(`Failed to sync ${item.type} after 3 attempts`);
          }
          
          allSuccessful = false;
        }
      }

      // Sync exercise library cache
      await this.syncExerciseLibrary();

      return allSuccessful;
    } catch (error) {
      console.error('Error during sync:', error);
      return false;
    }
  }

  private async processSyncItem(item: any): Promise<void> {
    switch (item.type) {
      case 'workoutLog':
        if (item.action === 'update') {
          // Get user ID from the item or current user
          const userId = item.data.userId || item.userId;
          if (userId && item.date) {
            await userAPI.updateWorkoutLogItem(userId, item.date, item.data);
            console.log(`Synced workout log for ${item.date}`);
          }
        } else if (item.action === 'delete') {
          const userId = item.userId;
          if (userId && item.date) {
            await userAPI.deleteWorkoutLogItem(userId, item.date);
            console.log(`Deleted workout log for ${item.date}`);
          }
        }
        break;

      case 'exercise':
        if (item.action === 'create') {
          await exerciseAPI.createExercise(item.data);
          console.log(`Created exercise: ${item.data.name}`);
        } else if (item.action === 'update') {
          await exerciseAPI.updateExercise(item.data._id, item.data);
          console.log(`Updated exercise: ${item.data.name}`);
        } else if (item.action === 'delete') {
          await exerciseAPI.deleteExercise(item.data._id);
          console.log(`Deleted exercise: ${item.data._id}`);
        }
        break;

      default:
        console.warn(`Unknown sync item type: ${item.type}`);
    }
  }

  private async syncExerciseLibrary(): Promise<void> {
    try {
      // Get fresh exercise library from server
      const response = await exerciseAPI.getExercises();
      if (response.data) {
        // Cache exercises locally
        await OfflineStorage.cacheExercises(response.data);
        console.log(`Cached ${response.data.length} exercises`);
      }
    } catch (error) {
      console.error('Error syncing exercise library:', error);
      // Don't throw - this shouldn't fail the entire sync
    }
  }

  // Public API
  onStatusChange(callback: (status: SyncStatus) => void): () => void {
    this.syncCallbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.syncCallbacks.indexOf(callback);
      if (index > -1) {
        this.syncCallbacks.splice(index, 1);
      }
    };
  }

  getStatus(): SyncStatus {
    return { ...this.syncStatus };
  }

  async forcSync(): Promise<boolean> {
    return this.triggerSync();
  }

  private notifyStatusChange(): void {
    this.syncCallbacks.forEach(callback => {
      try {
        callback({ ...this.syncStatus });
      } catch (error) {
        console.error('Error in sync status callback:', error);
      }
    });
  }

  private async saveSyncStatus(): Promise<void> {
    try {
      const statusToSave = {
        lastSyncAttempt: this.syncStatus.lastSyncAttempt,
        lastSuccessfulSync: this.syncStatus.lastSuccessfulSync,
        syncErrors: this.syncStatus.syncErrors,
      };
      await AsyncStorage.setItem(SYNC_STATUS_KEY, JSON.stringify(statusToSave));
    } catch (error) {
      console.error('Error saving sync status:', error);
    }
  }

  // Cleanup
  destroy(): void {
    if (this.autoSyncInterval) {
      clearInterval(this.autoSyncInterval);
      this.autoSyncInterval = null;
    }
    this.syncCallbacks = [];
  }
}

export default SyncService.getInstance();