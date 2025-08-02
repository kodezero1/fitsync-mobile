import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Vibration,
  Dimensions,
  ListRenderItem,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import DragDropList, { DragEndParams } from 'react-native-draglist';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSpinner, Modal } from '../../components';
import { userAPI, exerciseAPI } from '../../services/api';
import { WorkoutLogItem, Exercise, WorkoutLogExerciseData } from '../../types';
import { WeightSet, TimeSet, DistanceSet } from '../../utils/classes/sets';
import ExerciseBoxComponent from '../../components/workout/ExerciseBoxComponent';
import ExerciseSelectionModal from '../../components/workout/ExerciseSelectionModal';
import WorkoutTimer from '../../components/workout/WorkoutTimer';
import MuscleGroupIcons from '../../components/workout/MuscleGroupIcons';
import WorkoutNotesHistory from '../../components/workout/WorkoutNotesHistory';
import WorkoutSettings from '../../components/workout/WorkoutSettings';
import SaveNotification from '../../components/workout/SaveNotification';
import WorkoutNameInput from '../../components/workout/WorkoutNameInput';
import ExerciseCamera from '../../components/camera/ExerciseCamera';
import OfflineStorage from '../../services/offlineStorage';
import NotificationService from '../../services/notificationService';
import HealthService from '../../services/healthService';

interface WorkoutLogItemScreenProps {
  navigation: any;
  route: {
    params: {
      date: string;
      logItem?: WorkoutLogItem;
      workoutName?: string;
      isResuming?: boolean;
      isViewOnly?: boolean;
    };
  };
}

const WorkoutLogItemScreen: React.FC<WorkoutLogItemScreenProps> = ({ navigation, route }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { date, logItem, workoutName, isResuming, isViewOnly } = route.params;

  const [currentLogItem, setCurrentLogItem] = useState<WorkoutLogItem>(
    logItem || {
      workoutName: workoutName || 'New Workout',
      exerciseData: [],
      workoutNote: '',
      completed: false,
      startedAt: new Date().toISOString(),
      duration: 0,
    }
  );

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setSaving] = useState(false);
  const [showExerciseSelection, setShowExerciseSelection] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [showNotesHistory, setShowNotesHistory] = useState(false);
  const [showWorkoutSettings, setShowWorkoutSettings] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraMode, setCameraMode] = useState<'photo' | 'video'>('photo');
  const [isTimerRunning, setIsTimerRunning] = useState(!isViewOnly && !currentLogItem.completed);
  const [workoutStartTime] = useState(new Date().getTime());
  const [saveTimeout, setSaveTimeout] = useState<NodeJS.Timeout | null>(null);

  // Auto-save functionality
  const debounceSave = useCallback((updatedLogItem: WorkoutLogItem, delay: number = 2000) => {
    setCurrentLogItem(updatedLogItem);
    
    if (isViewOnly) return;
    
    if (saveTimeout) clearTimeout(saveTimeout);
    setSaveTimeout(setTimeout(() => saveWorkoutLogItem(updatedLogItem), delay));
  }, [saveTimeout, isViewOnly]);

  const saveWorkoutLogItem = async (workoutLogItem: WorkoutLogItem) => {
    if (!user || isViewOnly) return;

    setSaving(true);
    try {
      // Save to offline storage first
      await OfflineStorage.saveWorkoutLogItem(date, workoutLogItem);
      
      // Try to sync to server
      const response = await userAPI.updateWorkoutLogItem(user.id, date, workoutLogItem);
      
      if (response.success) {
        setShowSaveSuccess(true);
        setTimeout(() => setShowSaveSuccess(false), 2000);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error('Error saving workout:', error);
      // Data is still saved offline, so don't show error
    } finally {
      setSaving(false);
    }
  };

  const handleAddExercise = (exercise: Exercise) => {
    let newExerciseData: WorkoutLogExerciseData;

    switch (exercise.metric) {
      case 'weight':
        newExerciseData = {
          exercise,
          metric: exercise.metric,
          exercise_id: exercise._id,
          sets: [new WeightSet()],
        };
        break;
      case 'time':
        newExerciseData = {
          exercise,
          metric: exercise.metric,
          exercise_id: exercise._id,
          sets: [new TimeSet()],
        };
        break;
      case 'distance':
        newExerciseData = {
          exercise,
          metric: exercise.metric,
          exercise_id: exercise._id,
          sets: [new DistanceSet()],
        };
        break;
      default:
        return;
    }

    const updatedLogItem = {
      ...currentLogItem,
      exerciseData: [...currentLogItem.exerciseData, newExerciseData],
    };

    debounceSave(updatedLogItem);
    setShowExerciseSelection(false);
  };

  const handleRemoveExercise = (exerciseId: string) => {
    const updatedLogItem = {
      ...currentLogItem,
      exerciseData: currentLogItem.exerciseData.filter(ex => ex.exercise_id !== exerciseId),
    };
    debounceSave(updatedLogItem);
  };

  const handleDragEnd = ({ from, to }: DragEndParams) => {
    if (from === to) return;

    const updatedExerciseData = [...currentLogItem.exerciseData];
    const [movedItem] = updatedExerciseData.splice(from, 1);
    updatedExerciseData.splice(to, 0, movedItem);

    const updatedLogItem = {
      ...currentLogItem,
      exerciseData: updatedExerciseData,
    };

    debounceSave(updatedLogItem, 0);
  };

  const handleWorkoutNameChange = (newName: string) => {
    const updatedLogItem = {
      ...currentLogItem,
      workoutName: newName,
    };
    debounceSave(updatedLogItem);
  };

  const handleWorkoutNoteChange = (newNote: string) => {
    const updatedLogItem = {
      ...currentLogItem,
      workoutNote: newNote,
    };
    debounceSave(updatedLogItem);
  };

  const handleNoteFromHistory = (note: string) => {
    handleWorkoutNoteChange(note);
  };

  const handleCopyPreviousWorkout = (previousLogItem: WorkoutLogItem) => {
    const updatedLogItem = {
      ...previousLogItem,
      startedAt: new Date().toISOString(),
      completedAt: undefined,
      completed: false,
      duration: 0,
      // Reset all sets to empty state
      exerciseData: previousLogItem.exerciseData.map(exerciseData => ({
        ...exerciseData,
        sets: exerciseData.sets.map(set => {
          if (exerciseData.metric === 'weight') {
            return new WeightSet({ type: set.type });
          } else if (exerciseData.metric === 'time') {
            return new TimeSet({ type: set.type });
          } else if (exerciseData.metric === 'distance') {
            return new DistanceSet({ type: set.type });
          }
          return set;
        }),
      })),
    };
    debounceSave(updatedLogItem, 0);
  };

  const handleResetAllSets = () => {
    const updatedLogItem = {
      ...currentLogItem,
      exerciseData: currentLogItem.exerciseData.map(exerciseData => ({
        ...exerciseData,
        sets: exerciseData.sets.map(set => {
          if (exerciseData.metric === 'weight') {
            return new WeightSet({ type: set.type });
          } else if (exerciseData.metric === 'time') {
            return new TimeSet({ type: set.type });
          } else if (exerciseData.metric === 'distance') {
            return new DistanceSet({ type: set.type });
          }
          return set;
        }),
      })),
    };
    debounceSave(updatedLogItem, 0);
  };

  const handleResetAllWeights = () => {
    const updatedLogItem = {
      ...currentLogItem,
      exerciseData: currentLogItem.exerciseData.map(exerciseData => ({
        ...exerciseData,
        sets: exerciseData.sets.map(set => {
          if (exerciseData.metric === 'weight') {
            const weightSet = set as WeightSet;
            return new WeightSet({ 
              type: weightSet.type,
              reps: weightSet.reps,
              weight: -1,
            });
          }
          return set;
        }),
      })),
    };
    debounceSave(updatedLogItem, 0);
  };

  const getMuscleGroups = (): string[] => {
    const muscles = new Set<string>();
    currentLogItem.exerciseData.forEach(exerciseData => {
      if (exerciseData.exercise?.muscleGroups) {
        exerciseData.exercise.muscleGroups.forEach(muscle => muscles.add(muscle));
      }
      if (exerciseData.exercise?.muscleGroup) {
        muscles.add(exerciseData.exercise.muscleGroup);
      }
    });
    return Array.from(muscles);
  };

  const handleCompleteWorkout = () => {
    Alert.alert(
      'Complete Workout',
      'Are you sure you want to mark this workout as complete?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            const duration = Math.floor((Date.now() - workoutStartTime) / 1000);
            const updatedLogItem = {
              ...currentLogItem,
              completed: true,
              completedAt: new Date().toISOString(),
              duration,
            };
            debounceSave(updatedLogItem, 0);
            setIsTimerRunning(false);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            
            // Send workout completion notification
            await NotificationService.sendWorkoutCompletionCelebration(
              currentLogItem.workoutName,
              duration
            );
            
            // Export workout to health app
            await HealthService.exportWorkout(updatedLogItem);
          },
        },
      ]
    );
  };

  const handleDeleteWorkout = () => {
    Alert.alert(
      'Delete Workout',
      'Are you sure you want to delete this workout? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (user && !isViewOnly) {
              try {
                await userAPI.deleteWorkoutLogItem(user.id, date);
                await OfflineStorage.deleteWorkoutLogItem(date);
              } catch (error) {
                console.error('Error deleting workout:', error);
              }
            }
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleCameraCapture = (uri: string, type: 'photo' | 'video') => {
    // Handle the captured media - could save to workout notes or separate media collection
    console.log(`Captured ${type}:`, uri);
    Alert.alert(
      'Media Captured',
      `${type === 'photo' ? 'Photo' : 'Video'} saved successfully! You can view it in your device's photo library.`,
      [{ text: 'OK' }]
    );
  };

  const openCamera = (mode: 'photo' | 'video') => {
    setCameraMode(mode);
    setShowCamera(true);
  };

  const renderExerciseItem = ({ item, index }: { item: WorkoutLogExerciseData; index: number }) => (
    <ExerciseBoxComponent
      key={item.exercise_id}
      exerciseData={item}
      exerciseIndex={index}
      selectedDate={date}
      currentWorkoutLogItem={currentLogItem}
      onRemoveExercise={handleRemoveExercise}
      onUpdateLogItem={debounceSave}
      isViewOnly={isViewOnly}
    />
  );

  useEffect(() => {
    // Cleanup timeout on unmount
    return () => {
      if (saveTimeout) clearTimeout(saveTimeout);
    };
  }, [saveTimeout]);

  return (
    <LinearGradient
      colors={
        theme.type === 'light' 
          ? ['#E9E9F3', '#EBEDF5'] // Web light gradient
          : ['#272829', '#262828'] // Web dark gradient
      }
      style={styles.container}
    >
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Web-style Header */}
        <View style={[styles.webHeader, { backgroundColor: theme.colors.body }]}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.webHeaderButton, { backgroundColor: theme.colors.buttonLight }]}
          >
            <Ionicons name="arrow-back" size={22} color={theme.colors.text} />
          </TouchableOpacity>
          
          <View style={styles.webHeaderCenter}>
            <Text style={[styles.workoutTitle, { 
              color: theme.colors.text, 
              fontSize: theme.fontSize.huge,
              fontWeight: theme.fontWeight.medium,
              letterSpacing: theme.letterSpacing.wide,
            }]}>
              {currentLogItem.workoutName}
            </Text>
            {isTimerRunning && (
              <Text style={[styles.timerText, { 
                color: theme.colors.accent,
                fontSize: theme.fontSize.md,
                fontWeight: theme.fontWeight.normal,
              }]}>
                <WorkoutTimer startTime={workoutStartTime} />
              </Text>
            )}
          </View>

          <View style={styles.webHeaderActions}>
            {!isViewOnly && (
              <TouchableOpacity
                onPress={() => openCamera('photo')}
                style={[styles.webActionButton, { backgroundColor: theme.colors.buttonLight }]}
              >
                <Ionicons name="camera" size={18} color={theme.colors.textLight} />
              </TouchableOpacity>
            )}
            
            {!isViewOnly && (
              <TouchableOpacity
                onPress={() => setShowWorkoutSettings(true)}
                style={[styles.webActionButton, { backgroundColor: theme.colors.buttonLight }]}
              >
                <Ionicons name="settings" size={18} color={theme.colors.textLight} />
              </TouchableOpacity>
            )}
            
            {!isViewOnly && (
              <TouchableOpacity
                onPress={handleDeleteWorkout}
                style={[styles.webActionButton, { backgroundColor: theme.colors.buttonLight }]}
              >
                <Ionicons name="trash" size={18} color={theme.colors.danger} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Web-style Content Container */}
        <View style={[styles.webContentContainer, { maxWidth: 450 }]}>
          <View style={styles.webContent}>
            {/* Muscle Groups Section */}
            {currentLogItem.exerciseData.length > 0 && getMuscleGroups().length > 0 && (
              <LinearGradient
                colors={theme.type === 'light' ? ['#DBDBE7', '#DDDDEB'] : ['#36373C', '#343641']}
                style={[styles.webMuscleSection, { 
                  borderColor: theme.colors.border,
                  shadowColor: theme.colors.boxShadow 
                }]}
              >
                <MuscleGroupIcons
                  muscleGroups={getMuscleGroups()}
                  size="small"
                  showLabels={true}
                  horizontal={true}
                />
              </LinearGradient>
            )}

            {/* Exercise List Container - Use DragDropList directly instead of nesting */}
            {currentLogItem.exerciseData.length > 0 ? (
              <View style={styles.webExerciseList}>
                <DragDropList
                  data={currentLogItem.exerciseData}
                  keyExtractor={(item) => item.exercise_id}
                  onReordered={handleDragEnd}
                  renderItem={renderExerciseItem}
                  scrollEnabled={true}
                  style={{ flex: 1 }}
                />
              </View>
            ) : (
              <LinearGradient
                colors={theme.type === 'light' ? ['#DBDBE7', '#DDDDEB'] : ['#36373C', '#343641']}
                style={[styles.webEmptyState, { 
                  borderColor: theme.colors.border,
                  shadowColor: theme.colors.boxShadow 
                }]}
              >
                <Ionicons name="barbell-outline" size={48} color={theme.colors.textLight} />
                <Text style={[styles.webEmptyTitle, { 
                  color: theme.colors.text,
                  fontSize: theme.fontSize.xl,
                  fontWeight: theme.fontWeight.normal,
                }]}>
                  No exercises added yet
                </Text>
                <Text style={[styles.webEmptySubtitle, { 
                  color: theme.colors.textLight,
                  fontSize: theme.fontSize.md,
                  fontWeight: theme.fontWeight.light,
                }]}>
                  Add your first exercise to start logging your workout
                </Text>
              </LinearGradient>
            )}

            {/* Web-style Add Exercise Button */}
            {!isViewOnly && (
              <TouchableOpacity
                style={[styles.webAddButton, { 
                  backgroundColor: theme.colors.buttonMedGradient,
                  borderColor: theme.colors.accent,
                  shadowColor: theme.colors.boxShadow,
                }]}
                onPress={() => setShowExerciseSelection(true)}
              >
                <LinearGradient
                  colors={theme.type === 'light' ? ['#DBDBE7', '#DDDDEB'] : ['#36373C', '#343641']}
                  style={styles.webAddButtonGradient}
                >
                  <Ionicons name="add" size={20} color={theme.colors.accent} />
                  <Text style={[styles.webAddButtonText, { 
                    color: theme.colors.text,
                    fontSize: theme.fontSize.xl,
                    fontWeight: theme.fontWeight.normal,
                  }]}>
                    Add Exercise
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            )}

            {/* Web-style Workout Notes */}
            <LinearGradient
              colors={theme.type === 'light' ? ['#DBDBE7', '#DDDDEB'] : ['#36373C', '#343641']}
              style={[styles.webNotesSection, { 
                borderColor: theme.colors.border,
                shadowColor: theme.colors.boxShadow 
              }]}
            >
              <View style={styles.webNotesHeader}>
                <Text style={[styles.webNotesTitle, { 
                  color: theme.colors.text,
                  fontSize: theme.fontSize.lg,
                  fontWeight: theme.fontWeight.normal,
                }]}>
                  Workout Notes
                </Text>
                {!isViewOnly && (
                  <TouchableOpacity
                    onPress={() => setShowNotesHistory(true)}
                    style={[styles.webNotesButton, { backgroundColor: theme.colors.buttonLight }]}
                  >
                    <Ionicons name="time" size={16} color={theme.colors.textLight} />
                  </TouchableOpacity>
                )}
              </View>
              <TextInput
                style={[styles.webNotesInput, { 
                  color: theme.colors.text, 
                  backgroundColor: 'transparent',
                  borderColor: 'transparent',
                  fontSize: theme.fontSize.md,
                  fontWeight: theme.fontWeight.normal,
                }]}
                value={currentLogItem.workoutNote}
                onChangeText={handleWorkoutNoteChange}
                placeholder="Add notes about your workout..."
                placeholderTextColor={theme.colors.textLight}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                editable={!isViewOnly}
              />
            </LinearGradient>

            {/* Web-style Complete Workout Button */}
            {!isViewOnly && !currentLogItem.completed && currentLogItem.exerciseData.length > 0 && (
              <TouchableOpacity
                style={[styles.webCompleteButton, { 
                  backgroundColor: theme.colors.accent,
                  shadowColor: theme.colors.boxShadow,
                }]}
                onPress={handleCompleteWorkout}
              >
                <Ionicons name="checkmark-circle" size={20} color={theme.colors.accentText} />
                <Text style={[styles.webCompleteButtonText, {
                  color: theme.colors.accentText,
                  fontSize: theme.fontSize.xl,
                  fontWeight: theme.fontWeight.normal,
                }]}>
                  Complete Workout
                </Text>
              </TouchableOpacity>
            )}

            {/* Web-style Completed Badge */}
            {currentLogItem.completed && (
              <LinearGradient
                colors={[theme.colors.success, theme.colors.success]}
                style={[styles.webCompletedBadge, { 
                  shadowColor: theme.colors.boxShadow 
                }]}
              >
                <Ionicons name="checkmark-circle" size={18} color="white" />
                <Text style={[styles.webCompletedText, {
                  color: 'white',
                  fontSize: theme.fontSize.md,
                  fontWeight: theme.fontWeight.medium,
                }]}>
                  Workout Completed
                </Text>
              </LinearGradient>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Exercise Selection Modal */}
      <ExerciseSelectionModal
        visible={showExerciseSelection}
        onClose={() => setShowExerciseSelection(false)}
        onSelectExercise={handleAddExercise}
        selectedExerciseIds={currentLogItem.exerciseData.map(ex => ex.exercise_id)}
      />

      {/* Workout Notes History Modal */}
      <WorkoutNotesHistory
        visible={showNotesHistory}
        onClose={() => setShowNotesHistory(false)}
        onNoteSelect={handleNoteFromHistory}
      />

      {/* Workout Settings Modal */}
      <WorkoutSettings
        visible={showWorkoutSettings}
        onClose={() => setShowWorkoutSettings(false)}
        currentWorkoutLogItem={currentLogItem}
        onResetAllSets={handleResetAllSets}
        onResetAllWeights={handleResetAllWeights}
        onDeleteWorkout={handleDeleteWorkout}
        onSaveWorkout={() => saveWorkoutLogItem(currentLogItem)}
      />

      {/* Save Notification */}
      <SaveNotification
        visible={isSaving || showSaveSuccess}
        isLoading={isSaving}
        message="Saved"
      />

      {/* Exercise Camera */}
      <ExerciseCamera
        visible={showCamera}
        onClose={() => setShowCamera(false)}
        mode={cameraMode}
        onMediaCapture={handleCameraCapture}
        exerciseName={currentLogItem.workoutName}
        maxDuration={60}
      />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  // Main container styles
  container: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  
  // Web-style header
  webHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(187, 187, 198, 0.3)',
  },
  webHeaderButton: {
    width: 35,
    height: 35,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  webHeaderCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  workoutTitle: {
    textAlign: 'center',
    marginBottom: 4,
  },
  timerText: {
    textAlign: 'center',
  },
  webHeaderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  webActionButton: {
    width: 32,
    height: 32,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  
  // Web-style content container
  webContentContainer: {
    flex: 1,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: 16,
  },
  webContent: {
    flex: 1,
    paddingVertical: 16,
  },
  
  // Web-style sections
  webMuscleSection: {
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  webExerciseList: {
    marginVertical: 8,
  },
  webEmptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    borderRadius: 10,
    marginVertical: 8,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  webEmptyTitle: {
    textAlign: 'center',
    marginTop: 16,
  },
  webEmptySubtitle: {
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  
  // Web-style buttons
  webAddButton: {
    borderRadius: 5,
    marginVertical: 12,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
    overflow: 'hidden',
  },
  webAddButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  webAddButtonText: {
    letterSpacing: 0.5,
  },
  
  // Web-style notes section
  webNotesSection: {
    borderRadius: 10,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  webNotesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  webNotesTitle: {
    letterSpacing: 0.5,
  },
  webNotesButton: {
    width: 28,
    height: 28,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  webNotesInput: {
    minHeight: 60,
    textAlignVertical: 'top',
    paddingTop: 8,
    paddingBottom: 8,
    lineHeight: 20,
  },
  
  // Web-style complete button
  webCompleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 5,
    marginVertical: 12,
    gap: 8,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  webCompleteButtonText: {
    letterSpacing: 0.5,
  },
  
  // Web-style completed badge
  webCompletedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 5,
    marginVertical: 12,
    gap: 8,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  webCompletedText: {
    letterSpacing: 0.5,
  },
});

export default WorkoutLogItemScreen;