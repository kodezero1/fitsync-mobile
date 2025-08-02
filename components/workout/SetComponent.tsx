import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { Exercise, Set, TimeSet, WeightSet, ExerciseHistory } from '../../types';
import { DistanceSet } from '../../utils/classes/sets';
import WeightSetComponent from './WeightSetComponent';
import TimerSetComponent from './TimerSetComponent';
import DistanceSetComponent from './DistanceSetComponent';

interface SetComponentProps {
  setIndex: number;
  exerciseIndex: number;
  set: Set;
  exerciseHistory?: ExerciseHistory;
  metric: Exercise['metric'];
  mode: 'builder' | 'log';
  onWeightChange: (newWeight: number | string, exerciseIndex: number, setIndex: number) => void;
  onRepChange: (newReps: number | string, exerciseIndex: number, setIndex: number) => void;
  onTimeChange: (setData: TimeSet, exerciseIndex: number, setIndex: number) => void;
  onDistanceChange: (setData: DistanceSet, exerciseIndex: number, setIndex: number) => void;
  onSetTypeChange: (type: Set['type'], exerciseIndex: number, setIndex: number) => void;
  onUsePrevious: (
    prevExerciseData: { reps: string | number; weight: string | number },
    exerciseIndex: number,
    setIndex: number
  ) => void;
}

const SetComponent: React.FC<SetComponentProps> = ({
  setIndex,
  exerciseIndex,
  set,
  exerciseHistory,
  metric,
  mode,
  onWeightChange,
  onRepChange,
  onTimeChange,
  onDistanceChange,
  onSetTypeChange,
  onUsePrevious,
}) => {
  const { theme } = useTheme();
  const [showSetTypeModal, setShowSetTypeModal] = useState(false);

  const setTypes = [
    { title: 'Normal', type: '1' as const, icon: (setIndex + 1).toString() },
    { title: 'Warmup', type: 'W' as const, icon: 'W' },
    { title: 'Drop', type: 'D' as const, icon: 'D' },
    { title: 'Failure', type: 'F' as const, icon: 'F' },
  ];

  const getSetTypeDisplay = () => {
    const setType = setTypes.find(type => type.type === set.type);
    return setType ? setType.icon : (setIndex + 1).toString();
  };

  const getSetTypeColor = () => {
    switch (set.type) {
      case 'W': return '#FFA500'; // Orange for warmup
      case 'D': return '#FF6B35'; // Red-orange for drop
      case 'F': return '#DC3545'; // Red for failure
      default: return theme.colors.textLight;
    }
  };

  const handleSetTypeChange = (type: Set['type']) => {
    onSetTypeChange(type, exerciseIndex, setIndex);
    setShowSetTypeModal(false);
  };

  return (
    <View style={styles.container}>
      {/* Set Type Button */}
      <TouchableOpacity
        style={[styles.setTypeButton, { backgroundColor: theme.colors.surface }]}
        onPress={() => setShowSetTypeModal(true)}
      >
        <Text style={[styles.setTypeText, { color: getSetTypeColor() }]}>
          {getSetTypeDisplay()}
        </Text>
      </TouchableOpacity>

      {/* Set Type Modal */}
      <Modal
        visible={showSetTypeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSetTypeModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSetTypeModal(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              Set Type
            </Text>
            {setTypes.map((type) => (
              <TouchableOpacity
                key={type.type}
                style={[styles.setTypeOption, 
                  set.type === type.type && { backgroundColor: theme.colors.accent + '20' }
                ]}
                onPress={() => handleSetTypeChange(type.type)}
              >
                <View style={[styles.setTypeIcon, { backgroundColor: theme.colors.surface }]}>
                  <Text style={[styles.setTypeIconText, { color: theme.colors.text }]}>
                    {type.icon}
                  </Text>
                </View>
                <Text style={[styles.setTypeTitle, { color: theme.colors.text }]}>
                  {type.title}
                </Text>
                {set.type === type.type && (
                  <Ionicons name="checkmark" size={20} color={theme.colors.accent} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Metric Input */}
      <View style={styles.metricContainer}>
        {metric === 'weight' && (
          <WeightSetComponent
            set={set as WeightSet}
            setIndex={setIndex}
            exerciseIndex={exerciseIndex}
            onWeightChange={onWeightChange}
            onRepChange={onRepChange}
            onUsePrevious={onUsePrevious}
            exerciseHistory={exerciseHistory}
            showPrevious={mode === 'log'}
          />
        )}

        {metric === 'time' && (
          <TimerSetComponent
            set={set as TimeSet}
            setIndex={setIndex}
            exerciseIndex={exerciseIndex}
            onTimeChange={onTimeChange}
            showStartStop={mode === 'log'}
          />
        )}

        {metric === 'distance' && (
          <DistanceSetComponent
            set={set as DistanceSet}
            setIndex={setIndex}
            exerciseIndex={exerciseIndex}
            onDistanceChange={onDistanceChange}
            exerciseHistory={exerciseHistory}
            showPrevious={mode === 'log'}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
    paddingHorizontal: 4,
  },
  setTypeButton: {
    width: 32,
    height: 32,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  setTypeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  metricContainer: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    borderRadius: 12,
    padding: 20,
    minWidth: 200,
    maxWidth: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  setTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 4,
  },
  setTypeIcon: {
    width: 32,
    height: 32,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  setTypeIconText: {
    fontSize: 14,
    fontWeight: '500',
  },
  setTypeTitle: {
    flex: 1,
    fontSize: 16,
  },
});

export default SetComponent;