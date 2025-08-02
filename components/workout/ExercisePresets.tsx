import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { WorkoutLogExerciseData, Set } from '../../types';
import { WeightSet, TimeSet, DistanceSet } from '../../utils/classes/sets';
import { userAPI } from '../../services/api';

interface ExercisePresetsProps {
  visible: boolean;
  onClose: () => void;
  exerciseData: WorkoutLogExerciseData;
  onApplyPreset: (sets: Set[]) => void;
}

interface Preset {
  id: string;
  name: string;
  sets: Set[];
  description: string;
}

const ExercisePresets: React.FC<ExercisePresetsProps> = ({
  visible,
  onClose,
  exerciseData,
  onApplyPreset,
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [presets, setPresets] = useState<Preset[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const defaultPresets: Preset[] = [
    {
      id: 'default_1',
      name: '3x10',
      description: '3 sets of 10 reps',
      sets: [
        new WeightSet({ reps: 10, weight: -1 }),
        new WeightSet({ reps: 10, weight: -1 }),
        new WeightSet({ reps: 10, weight: -1 }),
      ],
    },
    {
      id: 'default_2',
      name: '4x8',
      description: '4 sets of 8 reps',
      sets: [
        new WeightSet({ reps: 8, weight: -1 }),
        new WeightSet({ reps: 8, weight: -1 }),
        new WeightSet({ reps: 8, weight: -1 }),
        new WeightSet({ reps: 8, weight: -1 }),
      ],
    },
    {
      id: 'default_3',
      name: '5x5',
      description: '5 sets of 5 reps (strength)',
      sets: [
        new WeightSet({ reps: 5, weight: -1 }),
        new WeightSet({ reps: 5, weight: -1 }),
        new WeightSet({ reps: 5, weight: -1 }),
        new WeightSet({ reps: 5, weight: -1 }),
        new WeightSet({ reps: 5, weight: -1 }),
      ],
    },
    {
      id: 'default_4',
      name: 'Pyramid',
      description: 'Ascending pyramid: 12, 10, 8, 6 reps',
      sets: [
        new WeightSet({ reps: 12, weight: -1 }),
        new WeightSet({ reps: 10, weight: -1 }),
        new WeightSet({ reps: 8, weight: -1 }),
        new WeightSet({ reps: 6, weight: -1 }),
      ],
    },
  ];

  const timePresets: Preset[] = [
    {
      id: 'time_1',
      name: '30 min',
      description: '30 minute session',
      sets: [new TimeSet({ duration: 1800 })],
    },
    {
      id: 'time_2',
      name: '45 min',
      description: '45 minute session',
      sets: [new TimeSet({ duration: 2700 })],
    },
    {
      id: 'time_3',
      name: '60 min',
      description: '60 minute session',
      sets: [new TimeSet({ duration: 3600 })],
    },
  ];

  const distancePresets: Preset[] = [
    {
      id: 'distance_1',
      name: '5K Run',
      description: '5 kilometer run',
      sets: [new DistanceSet({ distance: 5000, unit: 'meters' })],
    },
    {
      id: 'distance_2',
      name: '10K Run',
      description: '10 kilometer run',
      sets: [new DistanceSet({ distance: 10000, unit: 'meters' })],
    },
  ];

  const loadUserPresets = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const response = await userAPI.getUserPresets(user.id, exerciseData.exercise_id);
      if (response.data && response.data.presets) {
        // Convert API response to Preset format
        const userPresets: Preset[] = response.data.presets.map((preset: any) => ({
          id: preset.id,
          name: preset.name,
          description: preset.description,
          sets: preset.sets,
        }));
        setPresets(userPresets);
      }
    } catch (error) {
      console.error('Error loading user presets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPresetsForMetric = (): Preset[] => {
    const userPresetsForExercise = presets.filter(preset => 
      preset.sets.length > 0 && 
      preset.sets[0].constructor.name.toLowerCase().includes(exerciseData.metric)
    );

    switch (exerciseData.metric) {
      case 'weight':
        return [...userPresetsForExercise, ...defaultPresets];
      case 'time':
        return [...userPresetsForExercise, ...timePresets];
      case 'distance':
        return [...userPresetsForExercise, ...distancePresets];
      default:
        return [...userPresetsForExercise, ...defaultPresets];
    }
  };

  const handleApplyPreset = (preset: Preset) => {
    onApplyPreset(preset.sets);
  };

  const handleSaveCurrentAsPreset = () => {
    Alert.prompt(
      'Save Preset',
      'Enter a name for this preset:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: async (presetName) => {
            if (!presetName || !user) return;

            try {
              const newPreset: Preset = {
                id: `user_${Date.now()}`,
                name: presetName,
                description: `Custom preset for ${exerciseData.exercise?.name}`,
                sets: exerciseData.sets,
              };

              await userAPI.saveUserPreset(user.id, exerciseData.exercise_id, newPreset);
              setPresets(prev => [newPreset, ...prev]);
              
              Alert.alert('Success', 'Preset saved successfully!');
            } catch (error) {
              console.error('Error saving preset:', error);
              Alert.alert('Error', 'Failed to save preset. Please try again.');
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleDeletePreset = (presetId: string) => {
    Alert.alert(
      'Delete Preset',
      'Are you sure you want to delete this preset?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (user) {
                await userAPI.deleteUserPreset(user.id, presetId);
              }
              setPresets(prev => prev.filter(p => p.id !== presetId));
            } catch (error) {
              console.error('Error deleting preset:', error);
              Alert.alert('Error', 'Failed to delete preset. Please try again.');
            }
          },
        },
      ]
    );
  };

  const formatSetDescription = (sets: Set[]): string => {
    if (exerciseData.metric === 'weight') {
      const repCounts = sets.map(set => (set as any).reps || 0);
      return `${sets.length} sets: ${repCounts.join(', ')} reps`;
    } else if (exerciseData.metric === 'time') {
      const durations = sets.map(set => {
        const duration = (set as any).duration || 0;
        return `${Math.floor(duration / 60)}min`;
      });
      return durations.join(', ');
    } else if (exerciseData.metric === 'distance') {
      const distances = sets.map(set => {
        const distance = (set as any).distance || 0;
        const unit = (set as any).unit || 'meters';
        return `${distance}${unit}`;
      });
      return distances.join(', ');
    }
    return `${sets.length} sets`;
  };

  const renderPresetItem = ({ item }: { item: Preset }) => {
    const isUserPreset = item.id.startsWith('user_');
    
    return (
      <TouchableOpacity
        style={[styles.presetItem, { backgroundColor: theme.colors.surface }]}
        onPress={() => handleApplyPreset(item)}
      >
        <View style={styles.presetInfo}>
          <Text style={[styles.presetName, { color: theme.colors.text }]}>
            {item.name}
          </Text>
          <Text style={[styles.presetDescription, { color: theme.colors.textLight }]}>
            {formatSetDescription(item.sets)}
          </Text>
        </View>
        
        <View style={styles.presetActions}>
          {isUserPreset && (
            <TouchableOpacity
              onPress={() => handleDeletePreset(item.id)}
              style={styles.deleteButton}
            >
              <Ionicons name="trash" size={16} color={theme.colors.danger} />
            </TouchableOpacity>
          )}
          <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
        </View>
      </TouchableOpacity>
    );
  };

  useEffect(() => {
    if (visible) {
      loadUserPresets();
    }
  }, [visible, exerciseData.exercise_id]);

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
            Exercise Presets
          </Text>
          <TouchableOpacity
            onPress={handleSaveCurrentAsPreset}
            style={styles.saveButton}
          >
            <Ionicons name="bookmark" size={20} color={theme.colors.accent} />
          </TouchableOpacity>
        </View>

        {/* Exercise Info */}
        <View style={[styles.exerciseInfo, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.exerciseName, { color: theme.colors.text }]}>
            {exerciseData.exercise?.name}
          </Text>
          <Text style={[styles.currentSets, { color: theme.colors.textLight }]}>
            Current: {formatSetDescription(exerciseData.sets)}
          </Text>
        </View>

        {/* Presets List */}
        <FlatList
          data={getPresetsForMetric()}
          renderItem={renderPresetItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.presetsList}
          showsVerticalScrollIndicator={true}
        />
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
  saveButton: {
    padding: 4,
  },
  exerciseInfo: {
    padding: 16,
    margin: 16,
    borderRadius: 12,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  currentSets: {
    fontSize: 14,
  },
  presetsList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  presetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  presetInfo: {
    flex: 1,
  },
  presetName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  presetDescription: {
    fontSize: 14,
  },
  presetActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    padding: 8,
  },
});

export default ExercisePresets;