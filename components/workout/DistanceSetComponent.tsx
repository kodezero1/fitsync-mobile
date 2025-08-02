import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { DistanceSet, DistanceSetData } from '../../utils/classes/sets';
import { ExerciseHistory } from '../../types';

interface DistanceSetComponentProps {
  set: DistanceSet;
  setIndex: number;
  exerciseIndex: number;
  onDistanceChange: (setData: DistanceSet, exerciseIndex: number, setIndex: number) => void;
  onUsePrevious?: (
    prevExerciseData: { distance: number; unit: string; duration?: number },
    exerciseIndex: number,
    setIndex: number
  ) => void;
  exerciseHistory?: ExerciseHistory;
  showPrevious?: boolean;
}

const DistanceSetComponent: React.FC<DistanceSetComponentProps> = ({
  set,
  setIndex,
  exerciseIndex,
  onDistanceChange,
  onUsePrevious,
  exerciseHistory,
  showPrevious = false,
}) => {
  const { theme } = useTheme();
  const [distance, setDistance] = useState(set.distance > 0 ? set.distance.toString() : '');
  const [duration, setDuration] = useState(set.duration && set.duration > 0 ? set.duration.toString() : '');
  const [showUnitPicker, setShowUnitPicker] = useState(false);

  const units = [
    { value: 'meters', label: 'm', fullLabel: 'Meters' },
    { value: 'kilometers', label: 'km', fullLabel: 'Kilometers' },
    { value: 'miles', label: 'mi', fullLabel: 'Miles' },
    { value: 'yards', label: 'yd', fullLabel: 'Yards' },
  ] as const;

  useEffect(() => {
    const updatedSet = new DistanceSet({
      ...set,
      distance: parseFloat(distance) || 0,
      duration: duration ? parseFloat(duration) : undefined,
    });
    onDistanceChange(updatedSet, exerciseIndex, setIndex);
  }, [distance, duration, set.unit]);

  const handleDistanceChange = (value: string) => {
    // Allow decimal numbers
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setDistance(value);
    }
  };

  const handleDurationChange = (value: string) => {
    // Allow decimal numbers (for seconds)
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setDuration(value);
    }
  };

  const handleUnitChange = (newUnit: DistanceSetData['unit']) => {
    const updatedSet = new DistanceSet({
      ...set,
      unit: newUnit,
      distance: parseFloat(distance) || 0,
      duration: duration ? parseFloat(duration) : undefined,
    });
    onDistanceChange(updatedSet, exerciseIndex, setIndex);
    setShowUnitPicker(false);
  };

  const handleUsePrevious = () => {
    if (!exerciseHistory || !exerciseHistory.length || !onUsePrevious) return;

    const lastEntry = exerciseHistory[exerciseHistory.length - 1];
    if (lastEntry && lastEntry.sets && lastEntry.sets.length > setIndex) {
      const prevSet = lastEntry.sets[setIndex] as DistanceSet;
      if (prevSet && prevSet.distance > 0) {
        onUsePrevious(
          {
            distance: prevSet.distance,
            unit: prevSet.unit,
            duration: prevSet.duration,
          },
          exerciseIndex,
          setIndex
        );
        setDistance(prevSet.distance.toString());
        setDuration(prevSet.duration ? prevSet.duration.toString() : '');
      }
    }
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getPaceText = (): string | null => {
    if (!set.duration || set.distance <= 0) return null;
    
    const pace = set.getPace();
    if (!pace) return null;

    // Convert pace to more readable format (e.g., minutes per km/mile)
    let paceMinutes = 0;
    let paceUnit = '';
    
    switch (set.unit) {
      case 'kilometers':
        paceMinutes = pace * 1000 / 60; // minutes per km
        paceUnit = '/km';
        break;
      case 'miles':
        paceMinutes = pace * 1609.34 / 60; // minutes per mile
        paceUnit = '/mi';
        break;
      case 'meters':
        paceMinutes = pace / 60; // minutes per meter (unusual but possible)
        paceUnit = '/m';
        break;
      case 'yards':
        paceMinutes = pace * 0.9144 / 60; // minutes per yard
        paceUnit = '/yd';
        break;
    }

    return `${formatTime(paceMinutes * 60)}${paceUnit}`;
  };

  const currentUnit = units.find(u => u.value === set.unit) || units[1]; // Default to km

  return (
    <View style={styles.container}>
      {/* Distance Input */}
      <View style={styles.inputGroup}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.surface,
              color: theme.colors.text,
              borderColor: theme.colors.border,
            }
          ]}
          value={distance}
          onChangeText={handleDistanceChange}
          placeholder="0"
          placeholderTextColor={theme.colors.textLight}
          keyboardType="decimal-pad"
          returnKeyType="next"
        />
        
        {/* Unit Selector */}
        <TouchableOpacity
          style={[styles.unitButton, { backgroundColor: theme.colors.accent }]}
          onPress={() => setShowUnitPicker(true)}
        >
          <Text style={[styles.unitText, { color: theme.colors.accentText }]}>
            {currentUnit.label}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Duration Input */}
      <View style={styles.inputGroup}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.surface,
              color: theme.colors.text,
              borderColor: theme.colors.border,
            }
          ]}
          value={duration}
          onChangeText={handleDurationChange}
          placeholder="Time (s)"
          placeholderTextColor={theme.colors.textLight}
          keyboardType="decimal-pad"
          returnKeyType="done"
        />
        <Text style={[styles.unitLabel, { color: theme.colors.textLight }]}>
          sec
        </Text>
      </View>

      {/* Pace Display */}
      {getPaceText() && (
        <View style={styles.paceContainer}>
          <Text style={[styles.paceText, { color: theme.colors.accent }]}>
            Pace: {getPaceText()}
          </Text>
        </View>
      )}

      {/* Previous Button */}
      {showPrevious && exerciseHistory && exerciseHistory.length > 0 && (
        <TouchableOpacity
          style={[styles.previousButton, { backgroundColor: theme.colors.surface }]}
          onPress={handleUsePrevious}
        >
          <Ionicons name="arrow-up" size={16} color={theme.colors.accent} />
          <Text style={[styles.previousText, { color: theme.colors.accent }]}>
            Prev
          </Text>
        </TouchableOpacity>
      )}

      {/* Unit Picker Modal */}
      {showUnitPicker && (
        <View style={styles.unitPickerOverlay}>
          <View style={[styles.unitPicker, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.unitPickerTitle, { color: theme.colors.text }]}>
              Select Unit
            </Text>
            {units.map((unit) => (
              <TouchableOpacity
                key={unit.value}
                style={[
                  styles.unitOption,
                  set.unit === unit.value && { backgroundColor: theme.colors.accent + '20' }
                ]}
                onPress={() => handleUnitChange(unit.value)}
              >
                <Text style={[styles.unitOptionText, { color: theme.colors.text }]}>
                  {unit.fullLabel} ({unit.label})
                </Text>
                {set.unit === unit.value && (
                  <Ionicons name="checkmark" size={20} color={theme.colors.accent} />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.unitOption, { marginTop: 8 }]}
              onPress={() => setShowUnitPicker(false)}
            >
              <Text style={[styles.cancelText, { color: theme.colors.textLight }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    position: 'relative',
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  input: {
    flex: 1,
    height: 36,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    fontSize: 16,
    textAlign: 'center',
  },
  unitButton: {
    marginLeft: 4,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 4,
    minWidth: 32,
    alignItems: 'center',
  },
  unitText: {
    fontSize: 12,
    fontWeight: '600',
  },
  unitLabel: {
    marginLeft: 4,
    fontSize: 12,
    minWidth: 24,
  },
  paceContainer: {
    position: 'absolute',
    bottom: -20,
    left: 0,
  },
  paceText: {
    fontSize: 10,
    fontWeight: '500',
  },
  previousButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 2,
  },
  previousText: {
    fontSize: 10,
    fontWeight: '500',
  },
  unitPickerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  unitPicker: {
    borderRadius: 12,
    padding: 16,
    minWidth: 200,
    maxWidth: 280,
  },
  unitPickerTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  unitOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 4,
  },
  unitOptionText: {
    fontSize: 14,
  },
  cancelText: {
    fontSize: 14,
    textAlign: 'center',
    width: '100%',
  },
});

export default DistanceSetComponent;