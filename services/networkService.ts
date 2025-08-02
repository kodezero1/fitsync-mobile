import NetInfo from '@react-native-community/netinfo';
import OfflineStorage from './offlineStorage';
import { userAPI, exerciseAPI } from './api';

interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean;
  type: string;
}

export class NetworkService {
  private static listeners: ((state: NetworkState) => void)[] = [];
  private static currentState: NetworkState = {
    isConnected: false,
    isInternetReachable: false,
    type: 'unknown'
  };

  static initialize() {
    // Subscribe to network state changes
    NetInfo.addEventListener(state => {
      const networkState: NetworkState = {
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable ?? false,
        type: state.type
      };

      const wasOffline = !this.currentState.isConnected;
      const isNowOnline = networkState.isConnected;

      this.currentState = networkState;

      // Notify listeners
      this.listeners.forEach(listener => listener(networkState));

      // If we just came back online, attempt to sync
      if (wasOffline && isNowOnline) {
        this.syncOfflineData();
      }
    });
  }

  static addNetworkListener(callback: (state: NetworkState) => void) {
    this.listeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  static isOnline(): boolean {
    return this.currentState.isConnected && this.currentState.isInternetReachable;
  }

  static getNetworkState(): NetworkState {
    return this.currentState;
  }

  static async getCurrentNetworkState(): Promise<NetworkState> {
    const state = await NetInfo.fetch();
    return {
      isConnected: state.isConnected ?? false,
      isInternetReachable: state.isInternetReachable ?? false,
      type: state.type
    };
  }

  // Sync offline data when connection is restored
  private static async syncOfflineData(): Promise<void> {
    try {
      console.log('Starting offline data sync...');
      
      const syncQueue = await OfflineStorage.getSyncQueue();
      
      if (syncQueue.length === 0) {
        console.log('No items to sync');
        return;
      }

      console.log(`Syncing ${syncQueue.length} items...`);

      // Process sync queue
      for (const item of syncQueue) {
        try {
          await OfflineStorage.updateSyncQueueItemStatus(item.id, 'syncing');

          if (item.type === 'workout') {
            await this.syncWorkoutItem(item);
          } else if (item.type === 'exercise') {
            await this.syncExerciseItem(item);
          }

          // Remove from sync queue on success
          await OfflineStorage.removeSyncQueueItem(item.id);
          await OfflineStorage.updateSyncQueueItemStatus(item.id, 'synced');

        } catch (error) {
          console.error(`Failed to sync item ${item.id}:`, error);
          
          // Update retry count
          item.retryCount += 1;
          
          // If max retries reached, mark as failed
          if (item.retryCount >= 3) {
            await OfflineStorage.updateSyncQueueItemStatus(item.id, 'failed');
          }
        }
      }

      console.log('Offline data sync completed');
      
    } catch (error) {
      console.error('Error during offline sync:', error);
    }
  }

  private static async syncWorkoutItem(item: any): Promise<void> {
    switch (item.action) {
      case 'create':
        // Note: workout creation should be handled via userAPI for workout log items
        console.log('Workout creation sync not implemented in network service');
        break;

      case 'update':
        // Note: workout update should be handled via userAPI
        console.log('Workout update sync not implemented in network service');
        break;

      case 'delete':
        // Note: workout deletion should be handled via userAPI
        console.log('Workout deletion sync not implemented in network service');
        break;
    }
  }

  private static async syncExerciseItem(item: any): Promise<void> {
    switch (item.action) {
      case 'create':
        const createResponse = await exerciseAPI.createExercise(item.data);
        
        if (createResponse.data) {
          // Update local storage with server version
          const offlineExercises = await OfflineStorage.getOfflineExercises();
          const exerciseIndex = offlineExercises.findIndex(e => e._id === item.id);
          
          if (exerciseIndex !== -1) {
            // Replace with server version (this would need to be implemented in OfflineStorage)
            // For now, just mark as synced
          }
        }
        break;

      case 'update':
        await exerciseAPI.updateExercise(item.data._id, item.data);
        break;

      case 'delete':
        await exerciseAPI.deleteExercise(item.data._id);
        break;
    }
  }

  // Manual sync trigger
  static async forceSyncOfflineData(): Promise<{ success: boolean; syncedCount: number; errorCount: number }> {
    if (!this.isOnline()) {
      throw new Error('Cannot sync while offline');
    }

    const syncQueue = await OfflineStorage.getSyncQueue();
    let syncedCount = 0;
    let errorCount = 0;

    for (const item of syncQueue) {
      try {
        if (item.type === 'workout') {
          await this.syncWorkoutItem(item);
        } else if (item.type === 'exercise') {
          await this.syncExerciseItem(item);
        }

        await OfflineStorage.removeSyncQueueItem(item.id);
        await OfflineStorage.updateSyncQueueItemStatus(item.id, 'synced');
        syncedCount++;

      } catch (error) {
        console.error(`Failed to sync item ${item.id}:`, error);
        errorCount++;
      }
    }

    return {
      success: errorCount === 0,
      syncedCount,
      errorCount
    };
  }

  // Get sync status
  static async getSyncStatus(): Promise<{
    pendingCount: number;
    lastSyncAttempt?: string;
    isOnline: boolean;
  }> {
    const pendingCount = await OfflineStorage.getPendingSyncCount();
    
    return {
      pendingCount,
      isOnline: this.isOnline()
    };
  }
}