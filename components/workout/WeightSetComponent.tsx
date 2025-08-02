import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { TextInput } from '../index';
import { WeightSet, ExerciseHistory } from '../../types';

interface WeightSetComponentProps {
  set: WeightSet;
  setIndex: number;
  exerciseIndex: number;
  exerciseHistory?: ExerciseHistory;
  showPrevious: boolean;
  onWeightChange: (newWeight: number | string, exerciseIndex: number, setIndex: number) => void;
  onRepChange: (newReps: number | string, exerciseIndex: number, setIndex: number) => void;
  onUsePrevious: (
    prevExerciseData: { reps: string | number; weight: string | number },
    exerciseIndex: number,
    setIndex: number
  ) => void;
}

const WeightSetComponent: React.FC<WeightSetComponentProps> = ({
  set,
  setIndex,
  exerciseIndex,
  exerciseHistory,
  showPrevious,
  onWeightChange,
  onRepChange,
  onUsePrevious,
}) => {
  const { theme } = useTheme();
  const [weight, setWeight] = useState(set.weight?.toString() || '');
  const [reps, setReps] = useState(set.reps?.toString() || '');

  const prevExerciseData = useMemo(() => {
    if (!exerciseHistory) return null;

    // Type assertion for exercise history with weight sets
    const history = exerciseHistory as { sets: WeightSet[]; date: string }[];
    
    // Find the most recent complete workout
    const recent = history.find(({ sets }) => 
      sets.every(s => s.reps > 0 && s.weight > 0)
    );

    const prev = recent || history[0];
    if (!prev) return null;

    const prevReps = prev.sets[setIndex]?.reps;
    const prevWeight = prev.sets[setIndex]?.weight;

    return prevReps >= 0 && prevWeight >= 0 ? { reps: prevReps, weight: prevWeight } : null;
  }, [exerciseHistory, setIndex]);

  const handleWeightChange = (value: string) => {
    setWeight(value);
    onWeightChange(value, exerciseIndex, setIndex);
  };

  const handleRepChange = (value: string) => {
    setReps(value);
    onRepChange(value, exerciseIndex, setIndex);
  };

  const handleUsePrevious = () => {
    if (prevExerciseData) {
      setWeight(prevExerciseData.weight.toString());
      setReps(prevExerciseData.reps.toString());
      onUsePrevious(prevExerciseData, exerciseIndex, setIndex);
    }
  };

  const isCompleted = set.completed || (set.reps > 0 && set.weight > 0);

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        {/* Weight Input */}
        <View style={styles.inputWrapper}>
          <Text style={[styles.inputLabel, { color: theme.colors.textLight }]}>
            lbs
          </Text>
          <TextInput
            inputName={`weight-${exerciseIndex}-${setIndex}`}
            placeholder="0"
            onChange={handleWeightChange}
            keyboardType="numeric"
            style={[
              styles.input,
              isCompleted && { backgroundColor: theme.colors.accent + '20' }
            ]}
            clearable={false}
          />
        </View>

        {/* Multiplication Symbol */}
        <Text style={[styles.multiplier, { color: theme.colors.textLight }]}>×</Text>

        {/* Reps Input */}
        <View style={styles.inputWrapper}>
          <Text style={[styles.inputLabel, { color: theme.colors.textLight }]}>
            reps
          </Text>
          <TextInput
            inputName={`reps-${exerciseIndex}-${setIndex}`}
            placeholder="0"
            onChange={handleRepChange}
            keyboardType="numeric"
            style={[
              styles.input,
              isCompleted && { backgroundColor: theme.colors.accent + '20' }
            ]}
            clearable={false}
          />
        </View>
      </View>

      {/* Previous Set Data & Complete Button */}
      <View style={styles.actionsContainer}>
        {showPrevious && prevExerciseData && (
          <TouchableOpacity
            style={[styles.previousButton, { backgroundColor: theme.colors.surface }]}
            onPress={handleUsePrevious}
          >
            <Text style={[styles.previousText, { color: theme.colors.textLight }]}>
              {prevExerciseData.weight} × {prevExerciseData.reps}
            </Text>
          </TouchableOpacity>
        )}

        {/* Complete Set Button */}
        <TouchableOpacity
          style={[
            styles.completeButton,
            isCompleted 
              ? { backgroundColor: theme.colors.accent }
              : { backgroundColor: theme.colors.surface }
          ]}
        >
          <Ionicons 
            name={isCompleted ? "checkmark" : "ellipse-outline"} 
            size={16} 
            color={isCompleted ? theme.colors.accentText : theme.colors.textLight} 
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  inputWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '300',
    marginBottom: 2,
  },
  input: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
    minHeight: 36,
  },
  multiplier: {
    fontSize: 16,
    fontWeight: '300',
    marginHorizontal: 8,
    marginTop: 12,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  previousButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  previousText: {
    fontSize: 10,
    fontWeight: '300',
  },
  completeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default WeightSetComponent;