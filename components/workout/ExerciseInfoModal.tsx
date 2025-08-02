import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../../contexts/ThemeContext';
import { Exercise, ExerciseHistory } from '../../types';
import MuscleGroupIcons from './MuscleGroupIcons';

interface ExerciseInfoModalProps {
  visible: boolean;
  onClose: () => void;
  exercise: Exercise;
  exerciseHistory?: ExerciseHistory;
  showChart?: boolean;
}

const { width: screenWidth } = Dimensions.get('window');

const ExerciseInfoModal: React.FC<ExerciseInfoModalProps> = ({
  visible,
  onClose,
  exercise,
  exerciseHistory,
  showChart = true,
}) => {
  const { theme } = useTheme();
  const [chartData, setChartData] = useState<any>(null);
  const [isLoadingChart, setIsLoadingChart] = useState(false);

  useEffect(() => {
    if (visible && showChart && exerciseHistory) {
      generateChartData();
    }
  }, [visible, exerciseHistory, showChart]);

  const generateChartData = async () => {
    if (!exerciseHistory || exerciseHistory.length === 0) return;

    setIsLoadingChart(true);
    
    try {
      // Process exercise history for chart
      const sortedHistory = exerciseHistory.sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );

      if (exercise.metric === 'weight') {
        // Calculate max weight for each workout
        const weightData = sortedHistory.map(entry => {
          const maxWeight = Math.max(...entry.exerciseData.sets
            .filter(set => set.weight && set.weight > 0)
            .map(set => set.weight as number)
          );
          return {
            date: entry.date,
            value: maxWeight || 0,
          };
        }).filter(entry => entry.value > 0);

        if (weightData.length > 1) {
          const labels = weightData.slice(-10).map(entry => {
            const date = new Date(entry.date);
            return `${date.getMonth() + 1}/${date.getDate()}`;
          });
          
          const data = weightData.slice(-10).map(entry => entry.value);

          setChartData({
            labels,
            datasets: [{
              data,
              color: (opacity = 1) => theme.colors.accent,
              strokeWidth: 2,
            }],
          });
        }
      } else if (exercise.metric === 'time') {
        // Calculate total time for each workout
        const timeData = sortedHistory.map(entry => {
          const totalTime = entry.exerciseData.sets
            .filter(set => set.duration && set.duration > 0)
            .reduce((sum, set) => sum + (set.duration as number), 0);
          return {
            date: entry.date,
            value: totalTime / 60, // Convert to minutes
          };
        }).filter(entry => entry.value > 0);

        if (timeData.length > 1) {
          const labels = timeData.slice(-10).map(entry => {
            const date = new Date(entry.date);
            return `${date.getMonth() + 1}/${date.getDate()}`;
          });
          
          const data = timeData.slice(-10).map(entry => entry.value);

          setChartData({
            labels,
            datasets: [{
              data,
              color: (opacity = 1) => theme.colors.accent,
              strokeWidth: 2,
            }],
          });
        }
      }
    } catch (error) {
      console.error('Error generating chart data:', error);
    } finally {
      setIsLoadingChart(false);
    }
  };

  const renderExerciseDetails = () => (
    <View style={styles.detailsSection}>
      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: theme.colors.textLight }]}>
          Equipment
        </Text>
        <Text style={[styles.detailValue, { color: theme.colors.text }]}>
          {exercise.equipment || 'Not specified'}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: theme.colors.textLight }]}>
          Metric
        </Text>
        <Text style={[styles.detailValue, { color: theme.colors.text }]}>
          {exercise.metric?.toUpperCase() || 'WEIGHT'}
        </Text>
      </View>

      {exercise.instructions && (
        <View style={styles.instructionsSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Instructions
          </Text>
          <Text style={[styles.instructionsText, { color: theme.colors.textLight }]}>
            {exercise.instructions}
          </Text>
        </View>
      )}

      {exercise.muscleGroups && exercise.muscleGroups.length > 0 && (
        <View style={styles.muscleGroupsSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Muscle Groups
          </Text>
          <MuscleGroupIcons
            muscleGroups={exercise.muscleGroups}
            size="small"
            horizontal={false}
          />
        </View>
      )}
    </View>
  );

  const renderProgressChart = () => {
    if (!showChart || !exerciseHistory || exerciseHistory.length === 0) {
      return null;
    }

    return (
      <View style={styles.chartSection}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Progress Chart
        </Text>
        
        {isLoadingChart ? (
          <View style={styles.chartLoading}>
            <ActivityIndicator size="small" color={theme.colors.accent} />
            <Text style={[styles.loadingText, { color: theme.colors.textLight }]}>
              Loading chart...
            </Text>
          </View>
        ) : chartData ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <LineChart
              data={chartData}
              width={Math.max(screenWidth - 64, chartData.labels.length * 50)}
              height={200}
              chartConfig={{
                backgroundColor: theme.colors.surface,
                backgroundGradientFrom: theme.colors.surface,
                backgroundGradientTo: theme.colors.surface,
                decimalPlaces: exercise.metric === 'time' ? 1 : 0,
                color: (opacity = 1) => theme.colors.accent,
                labelColor: (opacity = 1) => theme.colors.textLight,
                style: {
                  borderRadius: 8,
                },
                propsForLabels: {
                  fontSize: 10,
                },
                propsForVerticalLabels: {
                  fontSize: 10,
                },
                propsForHorizontalLabels: {
                  fontSize: 10,
                },
              }}
              bezier
              style={styles.chart}
            />
          </ScrollView>
        ) : (
          <View style={styles.noChart}>
            <Ionicons name="bar-chart-outline" size={32} color={theme.colors.textLight} />
            <Text style={[styles.noChartText, { color: theme.colors.textLight }]}>
              Not enough data for chart
            </Text>
            <Text style={[styles.noChartSubtext, { color: theme.colors.textLight }]}>
              Complete more workouts to see your progress
            </Text>
          </View>
        )}
      </View>
    );
  };

  const renderRecentHistory = () => {
    if (!exerciseHistory || exerciseHistory.length === 0) {
      return null;
    }

    const recentHistory = exerciseHistory
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    return (
      <View style={styles.historySection}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Recent History
        </Text>
        
        {recentHistory.map((entry, index) => (
          <View key={`${entry.date}-${index}`} style={[styles.historyItem, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.historyDate, { color: theme.colors.text }]}>
              {new Date(entry.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </Text>
            <Text style={[styles.historyDetails, { color: theme.colors.textLight }]}>
              {entry.exerciseData.sets.length} sets
              {exercise.metric === 'weight' && (
                ` • Max: ${Math.max(...entry.exerciseData.sets
                  .filter(set => set.weight && set.weight > 0)
                  .map(set => set.weight as number)
                )}lbs`
              )}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.colors.card }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={[styles.exerciseName, { color: theme.colors.text }]}>
              {exercise.name}
            </Text>
            {exercise.muscleWorked && (
              <Text style={[styles.muscleWorked, { color: theme.colors.textLight }]}>
                {exercise.muscleWorked}
              </Text>
            )}
          </View>
          <View style={styles.headerSpacer} />
        </View>

        {/* Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {renderExerciseDetails()}
          {renderProgressChart()}
          {renderRecentHistory()}
        </ScrollView>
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
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  closeButton: {
    padding: 4,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  muscleWorked: {
    fontSize: 14,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  headerSpacer: {
    width: 32,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  detailsSection: {
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    textTransform: 'capitalize',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  instructionsSection: {
    marginTop: 16,
  },
  instructionsText: {
    fontSize: 14,
    lineHeight: 20,
  },
  muscleGroupsSection: {
    marginTop: 16,
  },
  chartSection: {
    marginBottom: 24,
  },
  chartLoading: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
  },
  chart: {
    borderRadius: 8,
  },
  noChart: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  noChartText: {
    fontSize: 16,
    fontWeight: '500',
  },
  noChartSubtext: {
    fontSize: 12,
    textAlign: 'center',
  },
  historySection: {
    marginBottom: 24,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  historyDate: {
    fontSize: 14,
    fontWeight: '500',
  },
  historyDetails: {
    fontSize: 12,
  },
});

export default ExerciseInfoModal;