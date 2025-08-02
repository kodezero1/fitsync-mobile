import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  PanGestureHandler,
  State,
  Alert,
  Vibration,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { Exercise, WorkoutLogItem, WorkoutLogExerciseData, Set } from '../../types';
import { WeightSet, TimeSet, DistanceSet } from '../../utils/classes/sets';
import SetComponent from './SetComponent';
import ExercisePresets from './ExercisePresets';

interface ExerciseBoxComponentProps {
  exerciseData: WorkoutLogExerciseData;
  exerciseIndex: number;
  selectedDate: string;
  currentWorkoutLogItem: WorkoutLogItem;
  onRemoveExercise: (exerciseId: string) => void;
  onUpdateLogItem: (updatedLogItem: WorkoutLogItem, delay?: number) => void;
  isViewOnly?: boolean;
}

const ExerciseBoxComponent: React.FC<ExerciseBoxComponentProps> = ({
  exerciseData,
  exerciseIndex,
  selectedDate,
  currentWorkoutLogItem,
  onRemoveExercise,
  onUpdateLogItem,
  isViewOnly = false,
}) => {
  const { theme } = useTheme();
  const { exercise, exercise_id, metric, sets } = exerciseData;
  
  const [showPresets, setShowPresets] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  
  // Swipe animation
  const translateX = useRef(new Animated.Value(0)).current;
  const swipeThreshold = 100;

  const handleSwipeGesture = ({ nativeEvent }: any) => {
    if (isViewOnly) return;
    
    if (nativeEvent.state === State.ACTIVE) {
      translateX.setValue(nativeEvent.translationX);
    } else if (nativeEvent.state === State.END) {
      if (nativeEvent.translationX < -swipeThreshold) {
        // Swipe left to delete
        Animated.timing(translateX, {
          toValue: -300,
          duration: 200,
          useNativeDriver: true,
        }).start(() => {
          handleRemoveExercise();
        });
      } else if (nativeEvent.translationX > swipeThreshold) {
        // Swipe right to show presets
        setShowPresets(true);
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      } else {
        // Return to center
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  const handleRemoveExercise = () => {
    if (isViewOnly) return;
    
    Alert.alert(
      'Remove Exercise',
      `Remove ${exercise?.name} from this workout?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            onRemoveExercise(exercise_id);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  const handleSetAdd = async () => {
    if (isViewOnly) return;
    
    const currentSets = currentWorkoutLogItem.exerciseData[exerciseIndex].sets;
    const lastSet = currentSets[currentSets.length - 1];
    let newSet: Set;

    switch (metric) {
      case 'weight':
        newSet = new WeightSet(lastSet as WeightSet);
        break;
      case 'time':
        newSet = new TimeSet();
        break;
      case 'distance':
        newSet = new DistanceSet(lastSet as DistanceSet);
        break;
      default:
        return;
    }

    const updatedLogItem = {
      ...currentWorkoutLogItem,
      exerciseData: currentWorkoutLogItem.exerciseData.map((ex, idx) =>
        idx === exerciseIndex
          ? { ...ex, sets: [...ex.sets, newSet] }
          : ex
      ),
    };

    onUpdateLogItem(updatedLogItem, 1000);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSetRemove = async () => {
    if (isViewOnly || sets.length <= 1) return;
    
    const updatedLogItem = {
      ...currentWorkoutLogItem,
      exerciseData: currentWorkoutLogItem.exerciseData.map((ex, idx) =>
        idx === exerciseIndex
          ? { ...ex, sets: ex.sets.slice(0, -1) }
          : ex
      ),
    };

    onUpdateLogItem(updatedLogItem, 1000);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleWeightChange = (newWeight: number | string, exerciseIdx: number, setIndex: number) => {
    const value = newWeight === '' ? -1 : Number(newWeight);
    
    const updatedLogItem = {
      ...currentWorkoutLogItem,
      exerciseData: currentWorkoutLogItem.exerciseData.map((ex, idx) =>
        idx === exerciseIdx
          ? {
              ...ex,
              sets: ex.sets.map((set, setIdx) =>
                setIdx === setIndex ? { ...set, weight: value } : set
              ),
            }
          : ex
      ),
    };

    onUpdateLogItem(updatedLogItem, 1000);
  };

  const handleRepChange = (newReps: number | string, exerciseIdx: number, setIndex: number) => {
    const value = newReps === '' ? -1 : Number(newReps);
    
    const updatedLogItem = {
      ...currentWorkoutLogItem,
      exerciseData: currentWorkoutLogItem.exerciseData.map((ex, idx) =>
        idx === exerciseIdx
          ? {
              ...ex,
              sets: ex.sets.map((set, setIdx) =>
                setIdx === setIndex ? { ...set, reps: value } : set
              ),
            }
          : ex
      ),
    };

    onUpdateLogItem(updatedLogItem, 1000);
  };

  const handleTimeChange = (setData: any, exerciseIdx: number, setIndex: number) => {
    const updatedLogItem = {
      ...currentWorkoutLogItem,
      exerciseData: currentWorkoutLogItem.exerciseData.map((ex, idx) =>
        idx === exerciseIdx
          ? {
              ...ex,
              sets: ex.sets.map((set, setIdx) =>
                setIdx === setIndex
                  ? {
                      ...set,
                      duration: setData.duration,
                      ongoing: setData.ongoing,
                      startedAt: setData.startedAt,
                    }
                  : set
              ),
            }
          : ex
      ),
    };

    onUpdateLogItem(updatedLogItem, 1000);
  };

  const handleDistanceChange = (setData: DistanceSet, exerciseIdx: number, setIndex: number) => {
    const updatedLogItem = {
      ...currentWorkoutLogItem,
      exerciseData: currentWorkoutLogItem.exerciseData.map((ex, idx) =>
        idx === exerciseIdx
          ? {
              ...ex,
              sets: ex.sets.map((set, setIdx) =>
                setIdx === setIndex
                  ? {
                      ...set,
                      distance: setData.distance,
                      unit: setData.unit,
                      duration: setData.duration,
                    }
                  : set
              ),
            }
          : ex
      ),
    };

    onUpdateLogItem(updatedLogItem, 1000);
  };

  const handleSetTypeChange = (type: Set['type'], exerciseIdx: number, setIndex: number) => {
    const updatedLogItem = {
      ...currentWorkoutLogItem,
      exerciseData: currentWorkoutLogItem.exerciseData.map((ex, idx) =>
        idx === exerciseIdx
          ? {
              ...ex,
              sets: ex.sets.map((set, setIdx) =>
                setIdx === setIndex ? { ...set, type } : set
              ),
            }
          : ex
      ),
    };

    onUpdateLogItem(updatedLogItem, 1000);
  };

  const handleUsePrevious = (
    prevData: { reps: string | number; weight: string | number },
    exerciseIdx: number,
    setIndex: number
  ) => {
    const updatedLogItem = {
      ...currentWorkoutLogItem,
      exerciseData: currentWorkoutLogItem.exerciseData.map((ex, idx) =>
        idx === exerciseIdx
          ? {
              ...ex,
              sets: ex.sets.map((set, setIdx) =>
                setIdx === setIndex
                  ? { ...set, weight: prevData.weight, reps: prevData.reps }
                  : set
              ),
            }
          : ex
      ),
    };

    onUpdateLogItem(updatedLogItem, 1000);
  };

  const handleApplyPreset = (presetSets: Set[]) => {
    const updatedLogItem = {
      ...currentWorkoutLogItem,
      exerciseData: currentWorkoutLogItem.exerciseData.map((ex, idx) =>
        idx === exerciseIndex ? { ...ex, sets: presetSets } : ex
      ),
    };

    onUpdateLogItem(updatedLogItem, 1000);
    setShowPresets(false);
    Vibration.vibrate(50);
  };

  return (
    <View style={styles.webContainer}>
      <PanGestureHandler onHandlerStateChange={handleSwipeGesture} enabled={!isViewOnly}>
        <Animated.View
          style={[
            styles.webExerciseBox,
            { transform: [{ translateX }] }
          ]}
        >
          {/* Web-style Exercise Container */}
          <LinearGradient
            colors={theme.type === 'light' ? ['#DBDBE7', '#DDDDEB'] : ['#36373C', '#343641']}
            style={[styles.webExerciseContainer, { 
              borderColor: theme.colors.border,
              shadowColor: theme.colors.boxShadow 
            }]}
          >
            {/* Web-style Exercise Header */}
            <View style={styles.webHeader}>
              <TouchableOpacity
                style={styles.webExerciseNameContainer}
                onPress={() => setIsExpanded(!isExpanded)}
              >
                <Text style={[styles.webExerciseName, { 
                  color: theme.colors.text,
                  fontSize: theme.fontSize.xl,
                  fontWeight: theme.fontWeight.normal,
                  letterSpacing: theme.letterSpacing.wider,
                }]}>
                  {exercise?.name || 'Loading...'}
                </Text>
                <Ionicons
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={theme.colors.textLight}
                />
              </TouchableOpacity>

              {!isViewOnly && (
                <View style={styles.webSetControls}>
                  <Text style={[styles.webSetLabel, { 
                    color: theme.colors.textLight,
                    fontSize: theme.fontSize.xs,
                    fontWeight: theme.fontWeight.normal,
                    letterSpacing: theme.letterSpacing.wider,
                  }]}>
                    SET
                  </Text>
                  <TouchableOpacity
                    style={[styles.webSetButton, { backgroundColor: theme.colors.buttonLight }]}
                    onPress={handleSetRemove}
                    disabled={sets.length <= 1}
                  >
                    <Text style={[styles.webSetButtonText, { 
                      color: sets.length <= 1 ? theme.colors.textLight : theme.colors.text,
                      fontSize: theme.fontSize.sm,
                    }]}>
                      −
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.webSetButton, { backgroundColor: theme.colors.buttonLight }]}
                    onPress={handleSetAdd}
                  >
                    <Text style={[styles.webSetButtonText, { 
                      color: theme.colors.text,
                      fontSize: theme.fontSize.sm,
                    }]}>
                      +
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
          </View>

            {/* Web-style Sets Container */}
            {isExpanded && (
              <View style={[styles.webSetsContainer, { backgroundColor: theme.colors.darkBg }]}>
                {/* Web-style Set Headers for Weight exercises */}
                {metric === 'weight' && (
                  <View style={styles.webSetHeaders}>
                    <View style={styles.webSetTypeHeader} />
                    <Text style={[styles.webHeaderText, { 
                      color: theme.colors.textLight,
                      fontSize: theme.fontSize.xs,
                      fontWeight: theme.fontWeight.normal,
                    }]}>REPS</Text>
                    <Text style={[styles.webHeaderText, { 
                      color: theme.colors.textLight,
                      fontSize: theme.fontSize.xs,
                      fontWeight: theme.fontWeight.normal,
                    }]}>WEIGHT</Text>
                    <Text style={[styles.webHeaderText, { 
                      color: theme.colors.textLight,
                      fontSize: theme.fontSize.xs,
                      fontWeight: theme.fontWeight.normal,
                    }]}>PREV</Text>
                  </View>
                )}

              {/* Render Sets */}
              {sets.map((set, setIndex) => (
                <SetComponent
                  key={`${exercise_id}_${setIndex}_${selectedDate}`}
                  set={set}
                  setIndex={setIndex}
                  exerciseIndex={exerciseIndex}
                  metric={metric}
                  mode="log"
                  onWeightChange={handleWeightChange}
                  onRepChange={handleRepChange}
                  onTimeChange={handleTimeChange}
                  onDistanceChange={handleDistanceChange}
                  onSetTypeChange={handleSetTypeChange}
                  onUsePrevious={handleUsePrevious}
                  exerciseHistory={undefined} // TODO: Implement exercise history
                />
              ))}
              </View>
            )}
          </LinearGradient>

          {/* Web-style Action Buttons (visible on swipe) */}
          {!isViewOnly && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.colors.accent }]}
                onPress={() => setShowPresets(true)}
              >
                <Ionicons name="bookmark" size={20} color={theme.colors.accentText} />
                <Text style={[styles.actionButtonText, { color: theme.colors.accentText }]}>
                  Presets
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.colors.danger }]}
                onPress={handleRemoveExercise}
              >
                <Ionicons name="trash" size={20} color="white" />
                <Text style={[styles.actionButtonText, { color: 'white' }]}>
                  Remove
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </PanGestureHandler>

      {/* Exercise Presets Modal */}
      <ExercisePresets
        visible={showPresets}
        onClose={() => setShowPresets(false)}
        exerciseData={exerciseData}
        onApplyPreset={handleApplyPreset}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  // Web-style container
  webContainer: {
    marginVertical: 8,
    marginHorizontal: 0,
  },
  webExerciseBox: {
    flex: 1,
  },
  webExerciseContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  
  // Web-style header
  webHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  webExerciseNameContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  webExerciseName: {
    marginRight: 8,
    textTransform: 'capitalize',
  },
  webSetControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  webSetLabel: {
    marginRight: 4,
  },
  webSetButton: {
    width: 22,
    height: 22,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 2,
  },
  webSetButtonText: {
    textAlign: 'center',
    lineHeight: 16,
  },
  
  // Web-style sets container
  webSetsContainer: {
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 4,
  },
  webSetHeaders: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 8,
    paddingHorizontal: 4,
  },
  webSetTypeHeader: {
    width: 30,
  },
  webHeaderText: {
    flex: 1,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  
  // Legacy styles (keeping for compatibility)
  container: {
    borderRadius: 12,
    marginVertical: 8,
    overflow: 'hidden',
  },
  exerciseBox: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseNameContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  setControls: {
    flexDirection: 'row',
    gap: 4,
  },
  setButton: {
    width: 36,
    height: 36,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  setButtonText: {
    fontSize: 18,
    fontWeight: '500',
  },
  setsContainer: {
    borderRadius: 8,
    padding: 12,
  },
  setHeaders: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  setTypeHeader: {
    width: 32,
    marginRight: 12,
  },
  headerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  actionButtons: {
    position: 'absolute',
    right: -200,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default ExerciseBoxComponent;