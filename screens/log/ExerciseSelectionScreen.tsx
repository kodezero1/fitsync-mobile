import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  SectionList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { TextInput } from '../../components';
import { exerciseAPI } from '../../services/api';
import { Exercise } from '../../types';

interface ExerciseSelectionScreenProps {
  onExerciseSelect: (exercise: Exercise) => void;
  onClose: () => void;
  selectedExercises?: Exercise[];
}

const ExerciseSelectionScreen: React.FC<ExerciseSelectionScreenProps> = ({
  onExerciseSelect,
  onClose,
  selectedExercises = [],
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState<string>('all');

  // Debounced search
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const muscleGroups = [
    { key: 'all', label: 'All' },
    { key: 'chest', label: 'Chest' },
    { key: 'upper back', label: 'Back' },
    { key: 'shoulder', label: 'Shoulders' },
    { key: 'biceps', label: 'Biceps' },
    { key: 'triceps', label: 'Triceps' },
    { key: 'upper leg', label: 'Legs' },
    { key: 'lower leg', label: 'Calves' },
    { key: 'core', label: 'Core' },
    { key: 'cardio', label: 'Cardio' },
  ];

  useEffect(() => {
    loadExercises();
  }, []);

  useEffect(() => {
    filterExercises();
  }, [exercises, debouncedSearchTerm, selectedMuscleGroup]);

  const loadExercises = async () => {
    setIsLoading(true);
    try {
      // Load default exercises and user's custom exercises
      const [defaultExercises, userExercises] = await Promise.all([
        exerciseAPI.getExercises(undefined, true), // Default exercises
        user ? exerciseAPI.getExercises(user.id, false) : Promise.resolve({ data: [] }), // User exercises
      ]);

      const allExercises = [
        ...(defaultExercises.data || []),
        ...(userExercises.data || []),
      ];

      setExercises(allExercises);
    } catch (error) {
      console.error('Error loading exercises:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterExercises = useCallback(() => {
    let filtered = exercises;

    // Filter by muscle group
    if (selectedMuscleGroup !== 'all') {
      filtered = filtered.filter(exercise => 
        exercise.muscleGroup === selectedMuscleGroup
      );
    }

    // Filter by search term
    if (debouncedSearchTerm) {
      const searchLower = debouncedSearchTerm.toLowerCase();
      filtered = filtered.filter(exercise =>
        exercise.name.toLowerCase().includes(searchLower) ||
        exercise.muscleWorked?.toLowerCase().includes(searchLower) ||
        exercise.equipment?.toLowerCase().includes(searchLower)
      );
    }

    setFilteredExercises(filtered);
  }, [exercises, debouncedSearchTerm, selectedMuscleGroup]);

  const groupExercisesByMuscleGroup = () => {
    const grouped = filteredExercises.reduce((acc, exercise) => {
      const group = exercise.muscleGroup || 'other';
      if (!acc[group]) acc[group] = [];
      acc[group].push(exercise);
      return acc;
    }, {} as Record<string, Exercise[]>);

    return Object.entries(grouped).map(([title, data]) => ({
      title: title.charAt(0).toUpperCase() + title.slice(1),
      data,
    }));
  };

  const isExerciseSelected = (exercise: Exercise) => {
    return selectedExercises.some(selected => selected._id === exercise._id);
  };

  const renderMuscleGroupFilter = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.muscleGroupFilter}
      contentContainerStyle={styles.muscleGroupContent}
    >
      {muscleGroups.map((group) => (
        <TouchableOpacity
          key={group.key}
          style={[
            styles.muscleGroupButton,
            {
              backgroundColor: selectedMuscleGroup === group.key 
                ? theme.colors.accent 
                : theme.colors.surface
            }
          ]}
          onPress={() => setSelectedMuscleGroup(group.key)}
        >
          <Text
            style={[
              styles.muscleGroupText,
              {
                color: selectedMuscleGroup === group.key 
                  ? theme.colors.accentText 
                  : theme.colors.text
              }
            ]}
          >
            {group.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderExerciseItem = ({ item: exercise }: { item: Exercise }) => (
    <TouchableOpacity
      style={[
        styles.exerciseItem,
        {
          backgroundColor: theme.colors.surface,
          borderColor: isExerciseSelected(exercise) ? theme.colors.accent : 'transparent',
          borderWidth: isExerciseSelected(exercise) ? 2 : 0,
        }
      ]}
      onPress={() => onExerciseSelect(exercise)}
    >
      <View style={styles.exerciseInfo}>
        <Text style={[styles.exerciseName, { color: theme.colors.text }]}>
          {exercise.name}
        </Text>
        <Text style={[styles.exerciseDetails, { color: theme.colors.textLight }]}>
          {exercise.equipment} • {exercise.muscleWorked}
        </Text>
      </View>
      
      <View style={styles.exerciseActions}>
        {isExerciseSelected(exercise) && (
          <Ionicons name="checkmark-circle" size={24} color={theme.colors.accent} />
        )}
        <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
      </View>
    </TouchableOpacity>
  );

  const renderSectionHeader = ({ section }: { section: { title: string } }) => (
    <View style={[styles.sectionHeader, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.sectionHeaderText, { color: theme.colors.textLight }]}>
        {section.title}
      </Text>
    </View>
  );

  const sectionData = groupExercisesByMuscleGroup();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.card }]}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Select Exercise
        </Text>
        <View style={styles.placeholder} />
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          inputName="exerciseSearch"
          placeholder="Search exercises..."
          onChange={setSearchTerm}
          style={styles.searchInput}
        />
      </View>

      {/* Muscle Group Filter */}
      {renderMuscleGroupFilter()}

      {/* Exercise List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.loadingText, { color: theme.colors.textLight }]}>
            Loading exercises...
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sectionData}
          keyExtractor={(item) => item._id || item.name}
          renderItem={renderExerciseItem}
          renderSectionHeader={renderSectionHeader}
          style={styles.exerciseList}
          contentContainerStyle={styles.exerciseListContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Empty State */}
      {!isLoading && filteredExercises.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="search" size={48} color={theme.colors.textLight} />
          <Text style={[styles.emptyStateText, { color: theme.colors.textLight }]}>
            No exercises found
          </Text>
          <Text style={[styles.emptyStateSubtext, { color: theme.colors.textLight }]}>
            Try adjusting your search or filters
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
  searchInput: {
    marginBottom: 0,
  },
  muscleGroupFilter: {
    maxHeight: 50,
  },
  muscleGroupContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  muscleGroupButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  muscleGroupText: {
    fontSize: 14,
    fontWeight: '500',
  },
  exerciseList: {
    flex: 1,
  },
  exerciseListContent: {
    paddingHorizontal: 16,
  },
  sectionHeader: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  sectionHeaderText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  exerciseDetails: {
    fontSize: 12,
  },
  exerciseActions: {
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

export default ExerciseSelectionScreen;