import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  ScrollView,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { WorkoutLogItem } from '../../types';
import { WeightSet, TimeSet, DistanceSet } from '../../utils/classes/sets';
import Toggle from '../Toggle';

interface WorkoutSettingsProps {
  visible: boolean;
  onClose: () => void;
  currentWorkoutLogItem: WorkoutLogItem;
  onResetAllSets: () => void;
  onResetAllWeights: () => void;
  onDeleteWorkout: () => void;
  onSaveWorkout: () => void;
}

const WorkoutSettings: React.FC<WorkoutSettingsProps> = ({
  visible,
  onClose,
  currentWorkoutLogItem,
  onResetAllSets,
  onResetAllWeights,
  onDeleteWorkout,
  onSaveWorkout,
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const compressWorkout = (workout: WorkoutLogItem): string => {
    const exercises = workout.exerciseData.map(ex => {
      const sets = ex.sets.map(set => {
        if (ex.metric === 'weight') {
          const weightSet = set as WeightSet;
          return `${weightSet.weight}x${weightSet.reps}`;
        } else if (ex.metric === 'time') {
          const timeSet = set as TimeSet;
          return `${Math.floor(timeSet.duration / 60)}:${(timeSet.duration % 60).toString().padStart(2, '0')}`;
        } else if (ex.metric === 'distance') {
          const distanceSet = set as DistanceSet;
          return `${distanceSet.distance}${distanceSet.unit}`;
        }
        return '';
      }).join(', ');
      
      return `${ex.exercise?.name || 'Exercise'}: ${sets}`;
    }).join('\n');

    return `${workout.workoutName}\n${new Date().toLocaleDateString()}\n\n${exercises}`;
  };

  const handleCopyWorkout = async () => {
    try {
      const workoutText = compressWorkout(currentWorkoutLogItem);
      await Share.share({
        message: workoutText,
        title: `${currentWorkoutLogItem.workoutName} - Workout`,
      });
    } catch (error) {
      console.error('Error sharing workout:', error);
      Alert.alert('Error', 'Failed to share workout. Please try again.');
    }
  };

  const handleResetAllSets = () => {
    Alert.alert(
      'Clear All Sets',
      'Are you sure you want to clear all sets? This will remove all reps, weights, times, and distances.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: onResetAllSets,
        },
      ]
    );
  };

  const handleResetAllWeights = () => {
    Alert.alert(
      'Clear All Weights',
      'Are you sure you want to clear all weights? This will only affect weight-based exercises.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: onResetAllWeights,
        },
      ]
    );
  };

  const handleDeleteWorkout = () => {
    Alert.alert(
      'Delete Workout',
      'Are you sure you want to delete this entire workout? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onDeleteWorkout();
            onClose();
          },
        },
      ]
    );
  };

  const settingsActions = [
    {
      title: 'Share Workout',
      icon: 'share-outline',
      onPress: handleCopyWorkout,
      color: theme.colors.accent,
    },
    {
      title: 'Save Workout',
      icon: 'bookmark-outline',
      onPress: onSaveWorkout,
      color: theme.colors.accent,
    },
    {
      title: 'Clear All Sets',
      icon: 'layers-outline',
      onPress: handleResetAllSets,
      color: theme.colors.warning || '#FFA500',
    },
    {
      title: 'Clear All Weights',
      icon: 'barbell-outline',
      onPress: handleResetAllWeights,
      color: theme.colors.warning || '#FFA500',
    },
    {
      title: 'Delete Workout',
      icon: 'trash-outline',
      onPress: handleDeleteWorkout,
      color: theme.colors.danger,
    },
  ];

  const preferences = [
    {
      key: 'showMuscleIconsInLog',
      title: 'Muscle Icons',
      description: 'Show muscle group icons in workout log',
    },
    {
      key: 'showExerciseChartsInLog',
      title: 'Exercise Charts',
      description: 'Show exercise progress charts in log',
    },
    {
      key: 'showDateBarInLog',
      title: 'Date Navigation',
      description: 'Show date navigation bar in log',
    },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.colors.card }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Workout Settings
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Workout Actions */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Workout Actions
            </Text>
            {settingsActions.map((action, index) => (
              <TouchableOpacity
                key={action.title}
                style={[
                  styles.actionItem,
                  { backgroundColor: theme.colors.surface },
                  action.title === 'Delete Workout' && { 
                    borderColor: theme.colors.danger,
                    borderWidth: 1,
                  }
                ]}
                onPress={action.onPress}
              >
                <View style={styles.actionContent}>
                  <Ionicons 
                    name={action.icon as any} 
                    size={20} 
                    color={action.color} 
                  />
                  <Text style={[styles.actionTitle, { color: theme.colors.text }]}>
                    {action.title}
                  </Text>
                </View>
                <Ionicons 
                  name="chevron-forward" 
                  size={16} 
                  color={theme.colors.textLight} 
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* UI Preferences */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Display Preferences
              </Text>
              <Text style={[styles.sectionSubtitle, { color: theme.colors.textLight }]}>
                OFF/ON
              </Text>
            </View>
            
            {preferences.map((pref) => (
              <View
                key={pref.key}
                style={[styles.preferenceItem, { backgroundColor: theme.colors.surface }]}
              >
                <View style={styles.preferenceContent}>
                  <Text style={[styles.preferenceTitle, { color: theme.colors.text }]}>
                    {pref.title}
                  </Text>
                  <Text style={[styles.preferenceDescription, { color: theme.colors.textLight }]}>
                    {pref.description}
                  </Text>
                </View>
                <Toggle
                  value={user?.preferences?.[pref.key] || false}
                  onValueChange={(value) => {
                    // TODO: Implement preference update
                    console.log(`Update ${pref.key} to ${value}`);
                  }}
                />
              </View>
            ))}
          </View>

          {/* Advanced Settings */}
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => setShowAdvanced(!showAdvanced)}
            >
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Advanced
              </Text>
              <View style={styles.advancedToggle}>
                <Text style={[styles.advancedToggleText, { color: theme.colors.textLight }]}>
                  {showAdvanced ? 'Hide' : 'Show'}
                </Text>
                <Ionicons
                  name={showAdvanced ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={theme.colors.textLight}
                />
              </View>
            </TouchableOpacity>

            {showAdvanced && (
              <View style={[styles.preferenceItem, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.preferenceContent}>
                  <Text style={[styles.preferenceTitle, { color: theme.colors.text }]}>
                    Show Duplicates in Search
                  </Text>
                  <Text style={[styles.preferenceDescription, { color: theme.colors.textLight }]}>
                    Show duplicate workout names in search results
                  </Text>
                </View>
                <Toggle
                  value={user?.preferences?.showDupesInWorkoutNameSearch || false}
                  onValueChange={(value) => {
                    // TODO: Implement preference update
                    console.log(`Update showDupesInWorkoutNameSearch to ${value}`);
                  }}
                />
              </View>
            )}
          </View>

          {/* Workout Stats */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Current Workout
            </Text>
            <View style={[styles.statsContainer, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.accent }]}>
                  {currentWorkoutLogItem.exerciseData.length}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textLight }]}>
                  Exercises
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.accent }]}>
                  {currentWorkoutLogItem.exerciseData.reduce((total, ex) => total + ex.sets.length, 0)}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textLight }]}>
                  Total Sets
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.accent }]}>
                  {currentWorkoutLogItem.duration ? Math.floor(currentWorkoutLogItem.duration / 60) : 0}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textLight }]}>
                  Minutes
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  preferenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  preferenceContent: {
    flex: 1,
    marginRight: 12,
  },
  preferenceTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  preferenceDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
  advancedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  advancedToggleText: {
    fontSize: 12,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderRadius: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
});

export default WorkoutSettings;