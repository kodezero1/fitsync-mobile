import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput as RNTextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { workoutAPI } from '../../services/api';
import { Workout } from '../../types';

interface WorkoutSelectionScreenProps {
  onWorkoutSelect: (workout: Workout) => void;
  onClose: () => void;
  selectedWorkouts?: Workout[];
}

const WorkoutSelectionScreen: React.FC<WorkoutSelectionScreenProps> = ({
  onWorkoutSelect,
  onClose,
  selectedWorkouts = [],
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [filteredWorkouts, setFilteredWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadWorkouts();
  }, []);

  useEffect(() => {
    filterWorkouts();
  }, [workouts, searchTerm]);

  const loadWorkouts = async () => {
    setIsLoading(true);
    try {
      const response = await workoutAPI.getWorkouts(user?.id);
      const userWorkouts = response.data || [];
      setWorkouts(userWorkouts);
    } catch (error) {
      console.error('Error loading workouts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterWorkouts = () => {
    let filtered = workouts;

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(workout =>
        workout.name.toLowerCase().includes(searchLower) ||
        workout.exercises?.some(exercise => 
          exercise.name.toLowerCase().includes(searchLower) ||
          exercise.muscleGroup?.toLowerCase().includes(searchLower)
        )
      );
    }

    setFilteredWorkouts(filtered);
  };

  const isWorkoutSelected = (workout: Workout) => {
    return selectedWorkouts.some(selected => selected._id === workout._id);
  };

  const renderWorkoutItem = (workout: Workout) => (
    <TouchableOpacity
      key={workout._id}
      style={[
        styles.workoutItem,
        {
          backgroundColor: theme.colors.surface,
          borderColor: isWorkoutSelected(workout) ? theme.colors.accent : 'transparent',
          borderWidth: isWorkoutSelected(workout) ? 2 : 0,
        }
      ]}
      onPress={() => onWorkoutSelect(workout)}
    >
      <View style={styles.workoutInfo}>
        <Text style={[styles.workoutName, { color: theme.colors.text }]}>
          {workout.name}
        </Text>
        <Text style={[styles.workoutDetails, { color: theme.colors.textLight }]}>
          {workout.exercises?.length || 0} exercises
          {workout.creatorName && ` • by ${workout.creatorName}`}
        </Text>
        
        {/* Exercise Preview */}
        <View style={styles.exercisePreview}>
          {workout.exercises?.slice(0, 3).map((exercise, i) => (
            <Text key={i} style={[styles.exerciseTag, { 
              backgroundColor: theme.colors.accent + '20',
              color: theme.colors.accent 
            }]}>
              {exercise.name}
            </Text>
          ))}
          {workout.exercises && workout.exercises.length > 3 && (
            <Text style={[styles.moreText, { color: theme.colors.textLight }]}>
              +{workout.exercises.length - 3} more
            </Text>
          )}
        </View>
      </View>
      
      <View style={styles.workoutActions}>
        {isWorkoutSelected(workout) && (
          <Ionicons name="checkmark-circle" size={24} color={theme.colors.accent} />
        )}
        <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.card }]}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Select Workout
        </Text>
        <View style={styles.placeholder} />
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchInputContainer, { backgroundColor: theme.colors.surface }]}>
          <Ionicons name="search" size={20} color={theme.colors.textLight} />
          <RNTextInput
            style={[styles.searchInput, { color: theme.colors.text }]}
            placeholder="Search workouts..."
            placeholderTextColor={theme.colors.textLight}
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
      </View>

      {/* Workout List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.loadingText, { color: theme.colors.textLight }]}>
            Loading workouts...
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.workoutList} showsVerticalScrollIndicator={false}>
          <View style={styles.workoutListContent}>
            {filteredWorkouts.map(renderWorkoutItem)}
          </View>
        </ScrollView>
      )}

      {/* Empty State */}
      {!isLoading && filteredWorkouts.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="barbell-outline" size={48} color={theme.colors.textLight} />
          <Text style={[styles.emptyStateText, { color: theme.colors.textLight }]}>
            {searchTerm ? 'No workouts found' : 'No workouts available'}
          </Text>
          <Text style={[styles.emptyStateSubtext, { color: theme.colors.textLight }]}>
            {searchTerm ? 'Try adjusting your search' : 'Create workouts in the Builder tab'}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
  },
  workoutList: {
    flex: 1,
  },
  workoutListContent: {
    paddingHorizontal: 16,
  },
  workoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  workoutDetails: {
    fontSize: 12,
    marginBottom: 8,
  },
  exercisePreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  exerciseTag: {
    fontSize: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
    marginBottom: 2,
  },
  moreText: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  workoutActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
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
});

export default WorkoutSelectionScreen;