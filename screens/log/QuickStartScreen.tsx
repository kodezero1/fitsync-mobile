import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { TextInput } from '../../components';
import { workoutAPI, routineAPI } from '../../services/api';
import { Workout, WorkoutLogItem } from '../../types';

interface QuickStartScreenProps {
  onStartOnTheFlyWorkout: () => void;
  onStartPremadeWorkout: (workout: Workout) => void;
  onStartLogItem: (logItem: WorkoutLogItem) => void;
  selectedDate: string;
}

const QuickStartScreen: React.FC<QuickStartScreenProps> = ({
  onStartOnTheFlyWorkout,
  onStartPremadeWorkout, 
  onStartLogItem,
  selectedDate,
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [userWorkouts, setUserWorkouts] = useState<Workout[]>([]);
  const [savedWorkouts, setSavedWorkouts] = useState<Workout[]>([]);
  const [recentWorkouts, setRecentWorkouts] = useState<{ workoutName: string; date: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadUserWorkouts();
    }
  }, [user]);

  const loadUserWorkouts = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Load user's created workouts
      const createdWorkouts = await workoutAPI.getWorkouts(user.id);
      setUserWorkouts(createdWorkouts.data || []);

      // Load saved workouts (would need to implement this in API)
      // For now, using same data
      setSavedWorkouts(createdWorkouts.data || []);

      // Load recent workout history (would need to implement this)
      // For now, using sample data
      setRecentWorkouts([
        { workoutName: 'Push Day', date: '2024-01-15' },
        { workoutName: 'Pull Day', date: '2024-01-13' },
        { workoutName: 'Leg Day', date: '2024-01-11' },
      ]);

    } catch (error) {
      console.error('Error loading workouts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasteWorkout = () => {
    Alert.alert(
      'Paste Workout',
      'Paste workout functionality is not yet implemented in React Native. Please use the "On the Fly" option to create a workout.',
      [{ text: 'OK' }]
    );
  };

  const filteredWorkouts = userWorkouts.filter(workout =>
    workout.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSavedWorkouts = savedWorkouts.filter(workout =>
    workout.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRecentWorkouts = recentWorkouts.filter(workout =>
    workout.workoutName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Quick Start</Text>
          <TouchableOpacity
            style={[styles.pasteButton, { backgroundColor: theme.colors.surface }]}
            onPress={handlePasteWorkout}
          >
            <Ionicons name="clipboard" size={20} color={theme.colors.textLight} />
          </TouchableOpacity>
        </View>

        {/* On the Fly Button */}
        <TouchableOpacity
          style={[styles.onTheFlyButton, { 
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.accent 
          }]}
          onPress={onStartOnTheFlyWorkout}
        >
          <View style={styles.onTheFlyHeader}>
            <View style={[styles.iconContainer, { 
              backgroundColor: theme.colors.accent,
              borderColor: theme.colors.accent 
            }]}>
              <Ionicons name="flash" size={20} color={theme.colors.accentText} />
            </View>
            <Text style={[styles.onTheFlyTitle, { color: theme.colors.text }]}>
              On the Fly
            </Text>
          </View>
          <Text style={[styles.onTheFlyDescription, { color: theme.colors.textLight }]}>
            Start with a blank workout and track your exercises as you go.
          </Text>
        </TouchableOpacity>

        {/* Search */}
        <TextInput
          inputName="quickStartSearch"
          placeholder="Search Workouts"
          onChange={setSearchTerm}
          style={styles.searchInput}
        />

        {/* Recent Workouts */}
        {filteredRecentWorkouts.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textLight }]}>
              Recent
            </Text>
            {filteredRecentWorkouts.map((workout, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.workoutItem, { backgroundColor: theme.colors.surface }]}
                onPress={() => {
                  // Convert recent workout to WorkoutLogItem format
                  const logItem: WorkoutLogItem = {
                    completed: false,
                    exerciseData: [],
                    workoutName: workout.workoutName,
                    workoutNote: '',
                  };
                  onStartLogItem(logItem);
                }}
              >
                <View style={styles.workoutInfo}>
                  <Text style={[styles.workoutName, { color: theme.colors.text }]}>
                    {workout.workoutName}
                  </Text>
                  <Text style={[styles.workoutDate, { color: theme.colors.textLight }]}>
                    {workout.date}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Created Workouts */}
        {filteredWorkouts.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textLight }]}>
              My Workouts
            </Text>
            {filteredWorkouts.map((workout) => (
              <TouchableOpacity
                key={workout._id}
                style={[styles.workoutItem, { backgroundColor: theme.colors.surface }]}
                onPress={() => onStartPremadeWorkout(workout)}
              >
                <View style={styles.workoutInfo}>
                  <Text style={[styles.workoutName, { color: theme.colors.text }]}>
                    {workout.name}
                  </Text>
                  <Text style={[styles.workoutDetails, { color: theme.colors.textLight }]}>
                    {workout.exercises?.length || 0} exercises
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Saved Workouts */}
        {filteredSavedWorkouts.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textLight }]}>
              Saved Workouts
            </Text>
            {filteredSavedWorkouts.slice(0, 3).map((workout) => (
              <TouchableOpacity
                key={`saved-${workout._id}`}
                style={[styles.workoutItem, { backgroundColor: theme.colors.surface }]}
                onPress={() => onStartPremadeWorkout(workout)}
              >
                <View style={styles.workoutInfo}>
                  <Text style={[styles.workoutName, { color: theme.colors.text }]}>
                    {workout.name}
                  </Text>
                  <Text style={[styles.workoutDetails, { color: theme.colors.textLight }]}>
                    By {workout.creatorName}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Empty State */}
        {!isLoading && filteredWorkouts.length === 0 && filteredSavedWorkouts.length === 0 && filteredRecentWorkouts.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="barbell-outline" size={48} color={theme.colors.textLight} />
            <Text style={[styles.emptyStateText, { color: theme.colors.textLight }]}>
              {searchTerm ? 'No workouts found' : 'Create your first workout to get started!'}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '300',
  },
  pasteButton: {
    padding: 8,
    borderRadius: 6,
  },
  onTheFlyButton: {
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  onTheFlyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
  },
  onTheFlyTitle: {
    fontSize: 18,
    fontWeight: '300',
  },
  onTheFlyDescription: {
    fontSize: 14,
    lineHeight: 18,
    marginLeft: 44,
    paddingLeft: 12,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255, 107, 53, 0.3)',
  },
  searchInput: {
    marginBottom: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '300',
    marginBottom: 8,
    marginLeft: 4,
  },
  workoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  workoutDate: {
    fontSize: 12,
  },
  workoutDetails: {
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyStateText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});

export default QuickStartScreen;