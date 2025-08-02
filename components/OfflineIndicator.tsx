import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { NetworkService } from '../services/networkService';
import OfflineStorage from '../services/offlineStorage';

interface OfflineIndicatorProps {
  style?: any;
}

const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ style }) => {
  const { theme } = useTheme();
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSync, setPendingSync] = useState(0);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResults, setSyncResults] = useState<{ syncedCount: number; errorCount: number } | null>(null);

  useEffect(() => {
    // Subscribe to network status changes
    const unsubscribe = NetworkService.addNetworkListener((networkState) => {
      setIsOnline(networkState.isConnected);
      
      // Update pending sync count when network status changes
      if (networkState.isConnected) {
        updatePendingCount();
      }
    });

    // Initial network state check
    NetworkService.getCurrentNetworkState().then((state) => {
      setIsOnline(state.isConnected);
    });

    // Initial pending count
    updatePendingCount();

    return unsubscribe;
  }, []);

  const updatePendingCount = async () => {
    try {
      const count = await OfflineStorage.getPendingSyncCount();
      setPendingSync(count);
    } catch (error) {
      console.error('Error updating pending count:', error);
    }
  };

  const handleSync = async () => {
    if (!isOnline) {
      return;
    }

    setIsSyncing(true);
    setSyncResults(null);

    try {
      const results = await NetworkService.forceSyncOfflineData();
      setSyncResults(results);
      
      // Update pending count after sync
      await updatePendingCount();
      
      // Auto-close modal after successful sync
      if (results.errorCount === 0) {
        setTimeout(() => {
          setShowSyncModal(false);
          setSyncResults(null);
        }, 2000);
      }
    } catch (error) {
      console.error('Sync failed:', error);
      setSyncResults({ syncedCount: 0, errorCount: 1 });
    } finally {
      setIsSyncing(false);
    }
  };

  const getStatusColor = () => {
    if (isOnline && pendingSync === 0) return theme.colors.success || '#28A745';
    if (isOnline && pendingSync > 0) return '#FFA500'; // Orange for pending sync
    return theme.colors.danger || '#DC3545'; // Red for offline
  };

  const getStatusText = () => {
    if (!isOnline) return 'Offline';
    if (pendingSync > 0) return `${pendingSync} pending`;
    return 'Online';
  };

  const getStatusIcon = () => {
    if (!isOnline) return 'cloud-offline';
    if (pendingSync > 0) return 'sync';
    return 'cloud-done';
  };

  if (isOnline && pendingSync === 0) {
    // Don't show indicator when everything is synced
    return null;
  }

  return (
    <>
      <TouchableOpacity
        style={[styles.container, { backgroundColor: getStatusColor() }, style]}
        onPress={() => setShowSyncModal(true)}
      >
        <Ionicons name={getStatusIcon()} size={12} color="white" />
        <Text style={styles.statusText}>
          {getStatusText()}
        </Text>
      </TouchableOpacity>

      {/* Sync Modal */}
      <Modal
        visible={showSyncModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSyncModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSyncModal(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
            <View style={styles.modalHeader}>
              <Ionicons name={getStatusIcon()} size={24} color={getStatusColor()} />
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Sync Status
              </Text>
            </View>

            <View style={styles.statusSection}>
              <Text style={[styles.statusLabel, { color: theme.colors.textLight }]}>
                Network Status:
              </Text>
              <Text style={[styles.statusValue, { color: isOnline ? theme.colors.success : theme.colors.danger }]}>
                {isOnline ? 'Online' : 'Offline'}
              </Text>
            </View>

            {pendingSync > 0 && (
              <View style={styles.statusSection}>
                <Text style={[styles.statusLabel, { color: theme.colors.textLight }]}>
                  Items to sync:
                </Text>
                <Text style={[styles.statusValue, { color: theme.colors.text }]}>
                  {pendingSync}
                </Text>
              </View>
            )}

            {syncResults && (
              <View style={styles.statusSection}>
                <Text style={[styles.statusLabel, { color: theme.colors.textLight }]}>
                  Last sync:
                </Text>
                <Text style={[
                  styles.statusValue, 
                  { color: syncResults.errorCount === 0 ? theme.colors.success : theme.colors.danger }
                ]}>
                  {syncResults.errorCount === 0 
                    ? `✓ ${syncResults.syncedCount} items synced`
                    : `✗ ${syncResults.errorCount} errors, ${syncResults.syncedCount} synced`
                  }
                </Text>
              </View>
            )}

            {isOnline && pendingSync > 0 && (
              <TouchableOpacity
                style={[
                  styles.syncButton,
                  { backgroundColor: theme.colors.accent },
                  isSyncing && { opacity: 0.6 }
                ]}
                onPress={handleSync}
                disabled={isSyncing}
              >
                {isSyncing ? (
                  <ActivityIndicator size="small" color={theme.colors.accentText} />
                ) : (
                  <Ionicons name="sync" size={16} color={theme.colors.accentText} />
                )}
                <Text style={[styles.syncButtonText, { color: theme.colors.accentText }]}>
                  {isSyncing ? 'Syncing...' : 'Sync Now'}
                </Text>
              </TouchableOpacity>
            )}

            {!isOnline && (
              <View style={styles.offlineMessage}>
                <Text style={[styles.offlineText, { color: theme.colors.textLight }]}>
                  Data will sync automatically when you're back online
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '500',
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    borderRadius: 12,
    padding: 20,
    minWidth: 280,
    maxWidth: 320,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  statusSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusLabel: {
    fontSize: 14,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  syncButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  offlineMessage: {
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 165, 0, 0.1)',
  },
  offlineText: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default OfflineIndicator;