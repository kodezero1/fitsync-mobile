import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { TextInput, Toggle } from '../../components';
import { exerciseAPI } from '../../services/api';
import { Exercise } from '../../types';

interface ExerciseBuilderProps {}

const initialExercise: Exercise = {
  _id: '',
  name: '',
  muscleGroup: '',
  muscleWorked: '',
  equipment: '',
  metric: 'weight',
  creator_id: '',
  creatorName: '',
  isDefault: false,
  description: '',
};

const muscleGroups = [
  'chest', 'upper back', 'shoulder', 'biceps', 'triceps', 
  'upper leg', 'lower leg', 'core', 'cardio', 'other'
];

const equipmentTypes = [
  'barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 
  'kettlebell', 'resistance band', 'medicine ball', 'other'
];

const ExerciseBuilder: React.FC<ExerciseBuilderProps> = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [exercise, setExercise] = useState<Exercise>(initialExercise);
  const [isSaving, setIsSaving] = useState(false);
  const [showMuscleGroups, setShowMuscleGroups] = useState(false);
  const [showEquipment, setShowEquipment] = useState(false);

  const updateExercise = useCallback((field: keyof Exercise, value: any) => {
    setExercise(prev => ({ ...prev, [field]: value }));
  }, []);

  const saveExercise = useCallback(async () => {
    if (!exercise.name.trim()) {
      Alert.alert('Error', 'Please enter an exercise name.');
      return;
    }

    if (!exercise.muscleGroup) {
      Alert.alert('Error', 'Please select a muscle group.');
      return;
    }

    if (!exercise.equipment) {
      Alert.alert('Error', 'Please select equipment type.');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'You must be logged in to create exercises.');
      return;
    }

    setIsSaving(true);
    try {
      const exerciseData = {
        ...exercise,
        creator_id: user.id,
        creatorName: user.username,
        muscleWorked: exercise.muscleWorked || exercise.muscleGroup,
        isDefault: false,
      };

      await exerciseAPI.createExercise(exerciseData);
      
      Alert.alert(
        'Success',
        'Exercise created successfully!',
        [
          { 
            text: 'OK', 
            onPress: () => setExercise(initialExercise)
          }
        ]
      );
    } catch (error) {
      console.error('Error saving exercise:', error);
      Alert.alert('Error', 'Failed to create exercise. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [exercise, user]);

  const clearExercise = useCallback(() => {
    Alert.alert(
      'Clear Exercise',
      'Are you sure you want to clear this exercise?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => setExercise(initialExercise),
        },
      ]
    );
  }, []);

  const renderMuscleGroupSelector = () => (
    <View style={styles.selectorSection}>
      <TouchableOpacity
        style={[styles.selectorHeader, { backgroundColor: theme.colors.surface }]}
        onPress={() => setShowMuscleGroups(!showMuscleGroups)}
      >
        <Text style={[styles.selectorLabel, { color: theme.colors.text }]}>
          Muscle Group
        </Text>
        <View style={styles.selectorValue}>
          <Text style={[styles.selectedText, { color: exercise.muscleGroup ? theme.colors.text : theme.colors.textLight }]}>
            {exercise.muscleGroup || 'Select muscle group'}
          </Text>
          <Ionicons 
            name={showMuscleGroups ? "chevron-up" : "chevron-down"} 
            size={20} 
            color={theme.colors.textLight} 
          />
        </View>
      </TouchableOpacity>

      {showMuscleGroups && (
        <View style={[styles.optionsList, { backgroundColor: theme.colors.surface }]}>
          {muscleGroups.map((group) => (
            <TouchableOpacity
              key={group}
              style={[
                styles.optionItem,
                exercise.muscleGroup === group && { backgroundColor: theme.colors.accent + '20' }
              ]}
              onPress={() => {
                updateExercise('muscleGroup', group);
                setShowMuscleGroups(false);
              }}
            >
              <Text style={[
                styles.optionText,
                { color: exercise.muscleGroup === group ? theme.colors.accent : theme.colors.text }
              ]}>
                {group.charAt(0).toUpperCase() + group.slice(1)}
              </Text>
              {exercise.muscleGroup === group && (
                <Ionicons name="checkmark" size={20} color={theme.colors.accent} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const renderEquipmentSelector = () => (
    <View style={styles.selectorSection}>
      <TouchableOpacity
        style={[styles.selectorHeader, { backgroundColor: theme.colors.surface }]}
        onPress={() => setShowEquipment(!showEquipment)}
      >
        <Text style={[styles.selectorLabel, { color: theme.colors.text }]}>
          Equipment
        </Text>
        <View style={styles.selectorValue}>
          <Text style={[styles.selectedText, { color: exercise.equipment ? theme.colors.text : theme.colors.textLight }]}>
            {exercise.equipment || 'Select equipment'}
          </Text>
          <Ionicons 
            name={showEquipment ? "chevron-up" : "chevron-down"} 
            size={20} 
            color={theme.colors.textLight} 
          />
        </View>
      </TouchableOpacity>

      {showEquipment && (
        <View style={[styles.optionsList, { backgroundColor: theme.colors.surface }]}>
          {equipmentTypes.map((equipment) => (
            <TouchableOpacity
              key={equipment}
              style={[
                styles.optionItem,
                exercise.equipment === equipment && { backgroundColor: theme.colors.accent + '20' }
              ]}
              onPress={() => {
                updateExercise('equipment', equipment);
                setShowEquipment(false);
              }}
            >
              <Text style={[
                styles.optionText,
                { color: exercise.equipment === equipment ? theme.colors.accent : theme.colors.text }
              ]}>
                {equipment.charAt(0).toUpperCase() + equipment.slice(1)}
              </Text>
              {exercise.equipment === equipment && (
                <Ionicons name="checkmark" size={20} color={theme.colors.accent} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const renderMetricSelector = () => (
    <View style={styles.metricSection}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
        Metric Type
      </Text>
      <View style={styles.metricOptions}>
        <TouchableOpacity
          style={[
            styles.metricOption,
            { backgroundColor: exercise.metric === 'weight' ? theme.colors.accent : theme.colors.surface }
          ]}
          onPress={() => updateExercise('metric', 'weight')}
        >
          <Ionicons 
            name="barbell" 
            size={20} 
            color={exercise.metric === 'weight' ? theme.colors.accentText : theme.colors.textLight} 
          />
          <Text style={[
            styles.metricText,
            { color: exercise.metric === 'weight' ? theme.colors.accentText : theme.colors.textLight }
          ]}>
            Weight & Reps
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.metricOption,
            { backgroundColor: exercise.metric === 'time' ? theme.colors.accent : theme.colors.surface }
          ]}
          onPress={() => updateExercise('metric', 'time')}
        >
          <Ionicons 
            name="timer" 
            size={20} 
            color={exercise.metric === 'time' ? theme.colors.accentText : theme.colors.textLight} 
          />
          <Text style={[
            styles.metricText,
            { color: exercise.metric === 'time' ? theme.colors.accentText : theme.colors.textLight }
          ]}>
            Time Based
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Exercise Name */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Exercise Name
          </Text>
          <TextInput
            inputName="exerciseName"
            placeholder="Enter exercise name..."
            onChange={(value) => updateExercise('name', value)}
            style={styles.nameInput}
          />
        </View>

        {/* Muscle Group Selector */}
        {renderMuscleGroupSelector()}

        {/* Equipment Selector */}
        {renderEquipmentSelector()}

        {/* Specific Muscle Worked */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Specific Muscle Worked (Optional)
          </Text>
          <TextInput
            inputName="muscleWorked"
            placeholder="e.g., anterior deltoids, inner chest..."
            onChange={(value) => updateExercise('muscleWorked', value)}
            style={styles.input}
          />
        </View>

        {/* Metric Type */}
        {renderMetricSelector()}

        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Description (Optional)
          </Text>
          <TextInput
            inputName="exerciseDescription"
            placeholder="Describe how to perform this exercise..."
            onChange={(value) => updateExercise('description', value)}
            style={styles.descriptionInput}
            multiline
          />
        </View>

        {/* Preview */}
        {exercise.name && (
          <View style={[styles.previewSection, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.previewTitle, { color: theme.colors.text }]}>
              Preview
            </Text>
            <View style={styles.previewContent}>
              <Text style={[styles.previewName, { color: theme.colors.text }]}>
                {exercise.name}
              </Text>
              <Text style={[styles.previewDetails, { color: theme.colors.textLight }]}>
                {exercise.equipment && exercise.muscleGroup && 
                  `${exercise.equipment} • ${exercise.muscleWorked || exercise.muscleGroup}`
                }
              </Text>
              <View style={styles.previewMetric}>
                <Ionicons 
                  name={exercise.metric === 'weight' ? 'barbell' : 'timer'} 
                  size={16} 
                  color={theme.colors.accent} 
                />
                <Text style={[styles.previewMetricText, { color: theme.colors.accent }]}>
                  {exercise.metric === 'weight' ? 'Weight & Reps' : 'Time Based'}
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      <View style={[styles.actionBar, { backgroundColor: theme.colors.card }]}>
        <TouchableOpacity
          style={[styles.clearButton, { backgroundColor: theme.colors.surface }]}
          onPress={clearExercise}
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
          onPress={saveExercise}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={theme.colors.accentText} />
          ) : (
            <Text style={[styles.saveButtonText, { color: theme.colors.accentText }]}>
              Create Exercise
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  nameInput: {
    fontSize: 16,
  },
  input: {
    fontSize: 14,
  },
  descriptionInput: {
    fontSize: 14,
    minHeight: 80,
  },
  selectorSection: {
    marginBottom: 24,
  },
  selectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
  },
  selectorLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  selectorValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedText: {
    fontSize: 14,
    marginRight: 8,
  },
  optionsList: {
    borderRadius: 8,
    marginTop: 8,
    overflow: 'hidden',
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  optionText: {
    fontSize: 14,
  },
  metricSection: {
    marginBottom: 24,
  },
  metricOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  metricOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
  },
  metricText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  previewSection: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  previewContent: {},
  previewName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  previewDetails: {
    fontSize: 14,
    marginBottom: 8,
  },
  previewMetric: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewMetricText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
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

export default ExerciseBuilder;