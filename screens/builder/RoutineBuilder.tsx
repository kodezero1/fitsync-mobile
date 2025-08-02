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
import WorkoutSelectionScreen from './WorkoutSelectionScreen';
import { routineAPI } from '../../services/api';
import { Routine, Workout } from '../../types';

interface RoutineBuilderProps {}

const initialRoutine: Routine = {
  _id: '',
  name: '',
  description: '',
  creator_id: '',
  creatorName: '',
  workouts: [],
  isPublic: false,
  date_created: '',
  tags: [],
};

const RoutineBuilder: React.FC<RoutineBuilderProps> = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [routine, setRoutine] = useState<Routine>(initialRoutine);
  const [isSaving, setIsSaving] = useState(false);
  const [showWorkoutSelection, setShowWorkoutSelection] = useState(false);

  const addWorkoutToRoutine = useCallback((workout: Workout) => {
    const isAlreadyAdded = routine.workouts.some(w => w._id === workout._id);
    
    if (isAlreadyAdded) {
      Alert.alert('Workout Already Added', 'This workout is already in your routine.');
      return;
    }

    setRoutine(prev => ({
      ...prev,
      workouts: [...prev.workouts, workout],
    }));
    
    setShowWorkoutSelection(false);
  }, [routine.workouts]);
  
  const onDragEnd = useCallback((fromIndex: number, toIndex: number) => {
    setRoutine(prev => {
      const newWorkouts = [...prev.workouts];
      const [removed] = newWorkouts.splice(fromIndex, 1);
      newWorkouts.splice(toIndex, 0, removed);
      return { ...prev, workouts: newWorkouts };
    });
  }, []);

  const removeWorkoutFromRoutine = useCallback((workoutId: string) => {
    Alert.alert(
      'Remove Workout',
      'Are you sure you want to remove this workout from the routine?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setRoutine(prev => ({
              ...prev,
              workouts: prev.workouts.filter(w => w._id !== workoutId),
            }));
          },
        },
      ]
    );
  }, []);

  const saveRoutine = useCallback(async () => {
    if (!routine.name.trim()) {
      Alert.alert('Error', 'Please enter a routine name.');
      return;
    }

    if (routine.workouts.length === 0) {
      Alert.alert('Error', 'Please add at least one workout to your routine.');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'You must be logged in to save routines.');
      return;
    }

    setIsSaving(true);
    try {
      const routineData = {
        ...routine,
        creator_id: user.id,
        creatorName: user.username,
        date_created: new Date().toISOString(),
      };

      await routineAPI.createRoutine(routineData);
      
      Alert.alert(
        'Success',
        'Routine saved successfully!',
        [
          { 
            text: 'OK', 
            onPress: () => setRoutine(initialRoutine)
          }
        ]
      );
    } catch (error) {
      console.error('Error saving routine:', error);
      Alert.alert('Error', 'Failed to save routine. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [routine, user]);

  const clearRoutine = useCallback(() => {
    Alert.alert(
      'Clear Routine',
      'Are you sure you want to clear this routine?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => setRoutine(initialRoutine),
        },
      ]
    );
  }, []);

  const renderWorkoutItem = ({ item: workout, index }: DragListRenderItemInfo<Workout>) => (
    <View style={[styles.workoutCard, { backgroundColor: theme.colors.surface }]}>
      {/* Drag Handle */}
      <View style={styles.dragHandle}>
        <Ionicons name="reorder-three" size={20} color={theme.colors.textLight} />
      </View>
      
      <View style={styles.workoutContent}>
        <View style={styles.workoutHeader}>
          <View style={styles.workoutInfo}>
            <View style={styles.workoutTitleRow}>
              <Text style={[styles.workoutName, { color: theme.colors.text }]}>
                {workout.name}
              </Text>
              <View style={[styles.dayBadge, { backgroundColor: theme.colors.accent }]}>
                <Text style={[styles.dayText, { color: theme.colors.accentText }]}>
                  Day {index + 1}
                </Text>
              </View>
            </View>
            <Text style={[styles.workoutDetails, { color: theme.colors.textLight }]}>
              {workout.exercises?.length || 0} exercises
              {workout.creatorName && ` • by ${workout.creatorName}`}
            </Text>
          </View>
          
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeWorkoutFromRoutine(workout._id)}
          >
            <Ionicons name="trash" size={18} color={theme.colors.danger} />
          </TouchableOpacity>
        </View>

        {/* Exercise Preview */}
        <View style={styles.exercisePreview}>
          {workout.exercises?.slice(0, 4).map((exercise, i) => (
            <View key={i} style={[styles.exerciseTag, { backgroundColor: theme.colors.accent + '20' }]}>
              <Text style={[styles.exerciseTagText, { color: theme.colors.accent }]}>
                {exercise.name}
              </Text>
            </View>
          ))}
          {workout.exercises && workout.exercises.length > 4 && (
            <Text style={[styles.moreExercisesText, { color: theme.colors.textLight }]}>
              +{workout.exercises.length - 4} more
            </Text>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Routine Details */}
      <View style={[styles.detailsSection, { backgroundColor: theme.colors.card }]}>
        <TextInput
          inputName="routineName"
          placeholder="Routine name..."
          onChange={(value) => setRoutine(prev => ({ ...prev, name: value }))}
          style={styles.nameInput}
        />
        
        <TextInput
          inputName="routineDescription"
          placeholder="Description (optional)..."
          onChange={(value) => setRoutine(prev => ({ ...prev, description: value }))}
          style={styles.descriptionInput}
          multiline
        />
        
        <View style={styles.routineStats}>
          <Text style={[styles.statText, { color: theme.colors.textLight }]}>
            {routine.workouts.length} workouts
          </Text>
          <Text style={[styles.statText, { color: theme.colors.textLight }]}>
            {routine.workouts.reduce((total, w) => total + (w.exercises?.length || 0), 0)} total exercises
          </Text>
        </View>
      </View>

      {/* Workout List */}
      <View style={styles.workoutList}>
        {routine.workouts.length > 0 ? (
          <DragList
            data={routine.workouts}
            keyExtractor={(item) => item._id}
            renderItem={renderWorkoutItem}
            onReordered={onDragEnd}
            contentContainerStyle={styles.dragListContent}
          />
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={theme.colors.textLight} />
            <Text style={[styles.emptyStateText, { color: theme.colors.textLight }]}>
              No workouts added yet
            </Text>
            <Text style={[styles.emptyStateSubtext, { color: theme.colors.textLight }]}>
              Add workouts to create your routine
            </Text>
          </View>
        )}
        
        {/* Add Workout Button - Always at bottom */}
        <View style={styles.addWorkoutContainer}>
          <TouchableOpacity
            style={[styles.addWorkoutButton, { backgroundColor: theme.colors.accent }]}
            onPress={() => setShowWorkoutSelection(true)}
          >
            <Ionicons name="add" size={24} color={theme.colors.accentText} />
            <Text style={[styles.addWorkoutText, { color: theme.colors.accentText }]}>
              Add Workout
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={[styles.actionBar, { backgroundColor: theme.colors.card }]}>
        <TouchableOpacity
          style={[styles.clearButton, { backgroundColor: theme.colors.surface }]}
          onPress={clearRoutine}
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
          onPress={saveRoutine}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={theme.colors.accentText} />
          ) : (
            <Text style={[styles.saveButtonText, { color: theme.colors.accentText }]}>
              Save Routine
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Workout Selection Modal */}
      <Modal
        visible={showWorkoutSelection}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <WorkoutSelectionScreen
          onWorkoutSelect={addWorkoutToRoutine}
          onClose={() => setShowWorkoutSelection(false)}
          selectedWorkouts={routine.workouts}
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
    marginBottom: 12,
  },
  descriptionInput: {
    fontSize: 14,
    marginBottom: 12,
    minHeight: 60,
  },
  routineStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 14,
  },
  workoutList: {
    flex: 1,
  },
  dragListContent: {
    padding: 16,
  },
  workoutCard: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  dragHandle: {
    paddingRight: 12,
    paddingTop: 4,
    justifyContent: 'center',
  },
  workoutContent: {
    flex: 1,
  },
  workoutHeader: {
    marginBottom: 12,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  dayBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  dayText: {
    fontSize: 10,
    fontWeight: '600',
  },
  workoutDetails: {
    fontSize: 12,
  },
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    padding: 8,
  },
  exercisePreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  exerciseTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
    marginBottom: 4,
  },
  exerciseTagText: {
    fontSize: 10,
    fontWeight: '500',
  },
  moreExercisesText: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  addWorkoutContainer: {
    padding: 16,
    paddingTop: 0,
  },
  addWorkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  addWorkoutText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '500',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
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

export default RoutineBuilder;