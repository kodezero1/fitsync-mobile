import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import WorkoutBuilder from './WorkoutBuilder';
import RoutineBuilder from './RoutineBuilder';
import ExerciseBuilder from './ExerciseBuilder';

export type BuilderType = 'workout' | 'routine' | 'exercise';

const BuilderScreen: React.FC = () => {
  const { theme } = useTheme();
  const [selectedBuilder, setSelectedBuilder] = useState<BuilderType>('workout');

  const builders: { type: BuilderType; label: string; component: React.ReactNode }[] = [
    { type: 'workout', label: 'Workout', component: <WorkoutBuilder /> },
    { type: 'routine', label: 'Routine', component: <RoutineBuilder /> },
    { type: 'exercise', label: 'Exercise', component: <ExerciseBuilder /> },
  ];

  const renderBuilderSelector = () => (
    <View style={[styles.selectorContainer, { backgroundColor: theme.colors.card }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.selectorContent}
      >
        {builders.map(({ type, label }) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.selectorButton,
              selectedBuilder === type && { backgroundColor: theme.colors.accent },
            ]}
            onPress={() => setSelectedBuilder(type)}
          >
            <Text
              style={[
                styles.selectorText,
                {
                  color: selectedBuilder === type 
                    ? theme.colors.accentText 
                    : theme.colors.textLight
                }
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const currentBuilder = builders.find(b => b.type === selectedBuilder);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.card }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Builder
        </Text>
      </View>

      {/* Builder Type Selector */}
      {renderBuilderSelector()}

      {/* Current Builder */}
      <View style={styles.builderContainer}>
        {currentBuilder?.component}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  selectorContainer: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  selectorContent: {
    paddingHorizontal: 16,
  },
  selectorButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
  },
  selectorText: {
    fontSize: 14,
    fontWeight: '600',
  },
  builderContainer: {
    flex: 1,
  },
});

export default BuilderScreen;