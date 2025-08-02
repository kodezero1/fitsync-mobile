import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  FlatList,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { exerciseAPI } from '../../services/api';
import { Exercise } from '../../types';
import { useDebouncedState } from '../../hooks/useDebouncedState';

interface ExerciseSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectExercise: (exercise: Exercise) => void;
  selectedExerciseIds: string[];
}

const { height: screenHeight } = Dimensions.get('window');

const ExerciseSelectionModal: React.FC<ExerciseSelectionModalProps> = ({
  visible,
  onClose,
  onSelectExercise,
  selectedExerciseIds,
}) => {
  const { theme } = useTheme();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const debouncedSearchQuery = useDebouncedState(searchQuery, 300);

  const categories = [
    { id: 'all', name: 'All', icon: 'fitness' },
    { id: 'chest', name: 'Chest', icon: 'body' },
    { id: 'back', name: 'Back', icon: 'body' },
    { id: 'shoulders', name: 'Shoulders', icon: 'body' },
    { id: 'arms', name: 'Arms', icon: 'body' },
    { id: 'legs', name: 'Legs', icon: 'body' },
    { id: 'core', name: 'Core', icon: 'body' },
    { id: 'cardio', name: 'Cardio', icon: 'heart' },
  ];

  const loadExercises = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await exerciseAPI.getAllExercises();
      if (response.data) {
        setExercises(response.data);
        setFilteredExercises(response.data);
      }
    } catch (error) {
      console.error('Error loading exercises:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const filterExercises = useCallback(() => {
    let filtered = exercises;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(exercise => 
        exercise.muscleGroups?.some(group => 
          group.toLowerCase().includes(selectedCategory)
        )
      );
    }

    // Filter by search query
    if (debouncedSearchQuery) {
      const query = debouncedSearchQuery.toLowerCase();
      filtered = filtered.filter(exercise =>
        exercise.name.toLowerCase().includes(query) ||
        exercise.muscleGroups?.some(group => group.toLowerCase().includes(query))
      );
    }

    setFilteredExercises(filtered);
  }, [exercises, selectedCategory, debouncedSearchQuery]);

  useEffect(() => {
    if (visible) {
      loadExercises();
    }
  }, [visible, loadExercises]);

  useEffect(() => {
    filterExercises();
  }, [filterExercises]);

  const handleSelectExercise = (exercise: Exercise) => {
    onSelectExercise(exercise);
  };

  const renderExerciseItem = ({ item }: { item: Exercise }) => {
    const isSelected = selectedExerciseIds.includes(item._id);
    
    return (
      <TouchableOpacity
        style={[
          styles.exerciseItem,
          { 
            backgroundColor: theme.colors.surface,
            borderColor: isSelected ? theme.colors.accent : 'transparent',
          }
        ]}
        onPress={() => handleSelectExercise(item)}
        disabled={isSelected}
      >
        <View style={styles.exerciseInfo}>
          <Text style={[styles.exerciseName, { color: theme.colors.text }]}>
            {item.name}
          </Text>
          <Text style={[styles.exerciseMuscles, { color: theme.colors.textLight }]}>
            {item.muscleGroups?.join(', ') || 'Unknown muscle groups'}
          </Text>
          <Text style={[styles.exerciseMetric, { color: theme.colors.accent }]}>
            {item.metric?.toUpperCase() || 'WEIGHT'}
          </Text>
        </View>
        
        {isSelected ? (
          <Ionicons name="checkmark-circle" size={24} color={theme.colors.accent} />
        ) : (
          <Ionicons name="add-circle-outline" size={24} color={theme.colors.textLight} />
        )}
      </TouchableOpacity>
    );
  };

  const renderCategoryTab = ({ item }: { item: typeof categories[0] }) => (
    <TouchableOpacity
      style={[
        styles.categoryTab,
        {
          backgroundColor: selectedCategory === item.id ? theme.colors.accent : theme.colors.surface,
        }
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <Ionicons
        name={item.icon as any}
        size={16}
        color={selectedCategory === item.id ? theme.colors.accentText : theme.colors.textLight}
      />
      <Text
        style={[
          styles.categoryTabText,
          {
            color: selectedCategory === item.id ? theme.colors.accentText : theme.colors.textLight,
          }
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Add Exercise
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: theme.colors.surface }]}>
          <Ionicons name="search" size={20} color={theme.colors.textLight} />
          <TextInput
            style={[styles.searchInput, { color: theme.colors.text }]}
            placeholder="Search exercises..."
            placeholderTextColor={theme.colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={theme.colors.textLight} />
            </TouchableOpacity>
          )}
        </View>

        {/* Category Tabs */}
        <FlatList
          data={categories}
          renderItem={renderCategoryTab}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        />

        {/* Exercise List */}
        <View style={styles.exerciseListContainer}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.accent} />
              <Text style={[styles.loadingText, { color: theme.colors.textLight }]}>
                Loading exercises...
              </Text>
            </View>
          ) : filteredExercises.length > 0 ? (
            <FlatList
              data={filteredExercises}
              renderItem={renderExerciseItem}
              keyExtractor={(item) => item._id}
              showsVerticalScrollIndicator={true}
              contentContainerStyle={styles.exerciseList}
              initialNumToRender={20}
              maxToRenderPerBatch={20}
              windowSize={10}
            />
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="search" size={64} color={theme.colors.textLight} />
              <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
                No exercises found
              </Text>
              <Text style={[styles.emptyStateSubtitle, { color: theme.colors.textLight }]}>
                Try adjusting your search or category filter
              </Text>
            </View>
          )}
        </View>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  exerciseListContainer: {
    flex: 1,
  },
  exerciseList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  exerciseMuscles: {
    fontSize: 12,
    marginBottom: 2,
    textTransform: 'capitalize',
  },
  exerciseMetric: {
    fontSize: 11,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  emptyStateSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
});

export default ExerciseSelectionModal;