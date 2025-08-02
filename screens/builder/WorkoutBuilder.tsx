import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import DragList, { DragListRenderItemInfo } from 'react-native-draglist';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { TextInput } from '../../components';
import ExerciseSelectionScreen from '../log/ExerciseSelectionScreen';
import SetComponent from '../../components/workout/SetComponent';
import { workoutAPI } from '../../services/api';
import { Workout, Exercise, Set, WorkoutExercise } from '../../types';

interface WorkoutBuilderProps {}

const initialWorkout: Workout = {
  _id: '',
  name: '',
  creator_id: '',
  creatorName: '',
  exercises: [],
  isPublic: false,
  date_created: '',
  numLogged: 0,
  muscleGroups: [],
};

const WorkoutBuilder: React.FC<WorkoutBuilderProps> = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [workout, setWorkout] = useState<Workout>(initialWorkout);
  const [showExerciseSelection, setShowExerciseSelection] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedExerciseIndex, setSelectedExerciseIndex] = useState<number | null>(null);

  const isExerciseInWorkout = useCallback((exercise: Exercise): boolean => {
    return workout.exercises.some(we => we.exercise_id === exercise._id);
  }, [workout.exercises]);

  const addExercise = useCallback((exercise: Exercise) => {
    if (isExerciseInWorkout(exercise)) {
      Alert.alert('Exercise Already Added', 'This exercise is already in your workout.');
      return;
    }

    let firstSet: Set;
    switch (exercise.metric) {
      case 'weight':
        firstSet = { reps: 0, weight: 0, type: '1' };
        break;
      case 'time':
        firstSet = { timeMs: 0, timeString: '00:00.00', type: '1' };
        break;
      default:
        firstSet = { reps: 0, weight: 0, type: '1' };
    }

    const workoutExercise: WorkoutExercise = {
      exercise_id: exercise._id!,
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      muscleWorked: exercise.muscleWorked,
      equipment: exercise.equipment,
      metric: exercise.metric,
      sets: [firstSet],
    };

    setWorkout(prev => ({
      ...prev,
      exercises: [...prev.exercises, workoutExercise],
      muscleGroups: [...new Set([...prev.muscleGroups, exercise.muscleGroup])],
    }));

    setShowExerciseSelection(false);
  }, [isExerciseInWorkout, workout.exercises, workout.muscleGroups]);

  const removeExercise = useCallback((index: number) => {
    Alert.alert(
      'Remove Exercise',
      'Are you sure you want to remove this exercise?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setWorkout(prev => ({
              ...prev,
              exercises: prev.exercises.filter((_, i) => i !== index),
            }));
          },
        },
      ]
    );
  }, []);

  const addSet = useCallback((exerciseIndex: number) => {
    const exercise = workout.exercises[exerciseIndex];
    let newSet: Set;

    switch (exercise.metric) {
      case 'weight':
        newSet = { reps: 0, weight: 0, type: '1' };
        break;
      case 'time':
        newSet = { timeMs: 0, timeString: '00:00.00', type: '1' };
        break;
      default:
        newSet = { reps: 0, weight: 0, type: '1' };
    }

    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) => 
        i === exerciseIndex 
          ? { ...ex, sets: [...ex.sets, newSet] }
          : ex
      ),
    }));
  }, [workout.exercises]);

  const removeSet = useCallback((exerciseIndex: number, setIndex: number) => {
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) => 
        i === exerciseIndex 
          ? { ...ex, sets: ex.sets.filter((_, si) => si !== setIndex) }
          : ex
      ),
    }));
  }, []);

  const onDragEnd = useCallback((fromIndex: number, toIndex: number) => {
    setWorkout(prev => {
      const newExercises = [...prev.exercises];
      const [removed] = newExercises.splice(fromIndex, 1);
      newExercises.splice(toIndex, 0, removed);
      return { ...prev, exercises: newExercises };
    });
  }, []);

  const handleWeightChange = useCallback((newWeight: number | string, exerciseIndex: number, setIndex: number) => {
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, ei) => 
        ei === exerciseIndex 
          ? {
              ...ex,
              sets: ex.sets.map((set, si) => 
                si === setIndex 
                  ? { ...set, weight: typeof newWeight === 'string' ? parseFloat(newWeight) || 0 : newWeight }
                  : set
              )
            }
          : ex
      ),
    }));
  }, []);

  const handleRepChange = useCallback((newReps: number | string, exerciseIndex: number, setIndex: number) => {
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, ei) => 
        ei === exerciseIndex 
          ? {
              ...ex,
              sets: ex.sets.map((set, si) => 
                si === setIndex 
                  ? { ...set, reps: typeof newReps === 'string' ? parseFloat(newReps) || 0 : newReps }
                  : set
              )
            }
          : ex
      ),
    }));
  }, []);

  const handleTimeChange = useCallback((setData: any, exerciseIndex: number, setIndex: number) => {
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, ei) => 
        ei === exerciseIndex 
          ? {
              ...ex,
              sets: ex.sets.map((set, si) => 
                si === setIndex ? setData : set
              )
            }
          : ex
      ),
    }));
  }, []);

  const handleDistanceChange = useCallback((setData: any, exerciseIndex: number, setIndex: number) => {
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, ei) => 
        ei === exerciseIndex 
          ? {
              ...ex,
              sets: ex.sets.map((set, si) => 
                si === setIndex ? setData : set
              )
            }
          : ex
      ),
    }));
  }, []);

  const handleSetTypeChange = useCallback((type: Set['type'], exerciseIndex: number, setIndex: number) => {
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, ei) => 
        ei === exerciseIndex 
          ? {
              ...ex,
              sets: ex.sets.map((set, si) => 
                si === setIndex 
                  ? { ...set, type }
                  : set
              )
            }
          : ex
      ),
    }));
  }, []);

  const handleUsePrevious = useCallback((prevData: any, exerciseIndex: number, setIndex: number) => {
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, ei) => 
        ei === exerciseIndex 
          ? {
              ...ex,
              sets: ex.sets.map((set, si) => 
                si === setIndex 
                  ? { ...set, ...prevData }
                  : set
              )
            }
          : ex
      ),
    }));
  }, []);

  const saveWorkout = useCallback(async () => {
    if (!workout.name.trim()) {
      Alert.alert('Error', 'Please enter a workout name.');
      return;
    }

    if (workout.exercises.length === 0) {
      Alert.alert('Error', 'Please add at least one exercise.');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'You must be logged in to save workouts.');
      return;
    }

    setIsSaving(true);
    try {
      const workoutData = {
        ...workout,
        creator_id: user.id,
        creatorName: user.username,
        date_created: new Date().toISOString(),
      };

      await workoutAPI.createWorkout(workoutData);
      
      Alert.alert(
        'Success',
        'Workout saved successfully!',
        [
          { 
            text: 'OK', 
            onPress: () => setWorkout(initialWorkout)
          }
        ]
      );
    } catch (error) {
      console.error('Error saving workout:', error);
      Alert.alert('Error', 'Failed to save workout. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [workout, user]);

  const clearWorkout = useCallback(() => {
    Alert.alert(
      'Clear Workout',
      'Are you sure you want to clear this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => setWorkout(initialWorkout),
        },
      ]
    );
  }, []);

  const renderExerciseItem = ({ item: exercise, index }: DragListRenderItemInfo<WorkoutExercise>) => (
    <View style={[styles.exerciseCard, { backgroundColor: theme.colors.surface }]}>
      {/* Exercise Header */}
      <View style={styles.exerciseHeader}>
        <View style={styles.exerciseInfo}>
          <Text style={[styles.exerciseName, { color: theme.colors.text }]}>
            {exercise.name}
          </Text>
          <Text style={[styles.exerciseDetails, { color: theme.colors.textLight }]}>
            {exercise.equipment} • {exercise.muscleWorked}
          </Text>
        </View>
        
        <View style={styles.exerciseActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => addSet(index)}
          >
            <Ionicons name="add" size={20} color={theme.colors.accent} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => removeExercise(index)}
          >
            <Ionicons name="trash" size={18} color={theme.colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Sets */}
      <View style={styles.setsContainer}>
        {exercise.sets.map((set, setIndex) => (
          <View key={setIndex} style={styles.setRow}>
            <SetComponent
              setIndex={setIndex}
              exerciseIndex={index}
              set={set}
              metric={exercise.metric}
              mode="builder"
              onWeightChange={handleWeightChange}
              onRepChange={handleRepChange}
              onTimeChange={handleTimeChange}
              onDistanceChange={handleDistanceChange}
              onSetTypeChange={handleSetTypeChange}
              onUsePrevious={handleUsePrevious}
            />
            
            {exercise.sets.length > 1 && (
              <TouchableOpacity
                style={styles.removeSetButton}
                onPress={() => removeSet(index, setIndex)}
              >
                <Ionicons name="close" size={16} color={theme.colors.textLight} />
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Workout Details */}
      <View style={[styles.detailsSection, { backgroundColor: theme.colors.card }]}>
        <TextInput
          inputName="workoutName"
          placeholder="Workout name..."
          onChange={(value) => setWorkout(prev => ({ ...prev, name: value }))}
          style={styles.nameInput}
        />
        
        <View style={styles.workoutStats}>
          <Text style={[styles.statText, { color: theme.colors.textLight }]}>
            {workout.exercises.length} exercises
          </Text>
          <Text style={[styles.statText, { color: theme.colors.textLight }]}>
            {workout.exercises.reduce((total, ex) => total + ex.sets.length, 0)} sets
          </Text>
        </View>
      </View>

      {/* Exercise List */}
      <ScrollView style={styles.exerciseList} showsVerticalScrollIndicator={false}>
        <DragList
          data={workout.exercises}
          keyExtractor={(item, index) => `${item.exercise_id}-${index}`}
          renderItem={renderExerciseItem}
          onReordered={onDragEnd}
          contentContainerStyle={styles.dragListContent}
        />

        {/* Add Exercise Button */}
        <TouchableOpacity
          style={[styles.addExerciseButton, { backgroundColor: theme.colors.accent }]}
          onPress={() => setShowExerciseSelection(true)}
        >
          <Ionicons name="add" size={24} color={theme.colors.accentText} />
          <Text style={[styles.addExerciseText, { color: theme.colors.accentText }]}>
            Add Exercise
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Action Buttons */}
      <View style={[styles.actionBar, { backgroundColor: theme.colors.card }]}>
        <TouchableOpacity
          style={[styles.clearButton, { backgroundColor: theme.colors.surface }]}
          onPress={clearWorkout}
        >
          <Text style={[styles.clearButtonText, { color: theme.colors.textLight }]}>
            Clear
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.saveButton,
            { backgroundColor: theme.colors.accent },
            isSaving && { opacity: 0.6 }
          ]}
          onPress={saveWorkout}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={theme.colors.accentText} />
          ) : (
            <Text style={[styles.saveButtonText, { color: theme.colors.accentText }]}>
              Save Workout
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Exercise Selection Modal */}
      <Modal
        visible={showExerciseSelection}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ExerciseSelectionScreen
          onExerciseSelect={addExercise}
          onClose={() => setShowExerciseSelection(false)}
          selectedExercises={workout.exercises.map(ex => ({ _id: ex.exercise_id, name: ex.name } as Exercise))}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  detailsSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  nameInput: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  workoutStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 14,
  },
  exerciseList: {
    flex: 1,
  },
  dragListContent: {
    padding: 16,
  },
  exerciseCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  exerciseDetails: {
    fontSize: 12,
  },
  exerciseActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  setsContainer: {
    marginTop: 8,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  removeSetButton: {
    marginLeft: 8,
    padding: 4,
  },
  addExerciseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  addExerciseText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  actionBar: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  clearButton: {
    flex: 0.3,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 12,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  saveButton: {
    flex: 0.7,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default WorkoutBuilder;