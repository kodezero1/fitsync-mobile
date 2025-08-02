import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { WorkoutLogItem, Exercise } from '../../types';

interface ProgressChartsProps {
  workoutLog: { [date: string]: WorkoutLogItem };
  exercises: Exercise[];
  selectedExerciseId?: string;
  onExerciseSelect?: (exerciseId: string) => void;
}

type ChartType = 'weight' | 'volume' | 'frequency' | 'duration';
type TimeRange = '1M' | '3M' | '6M' | '1Y';

const { width: screenWidth } = Dimensions.get('window');
const chartWidth = screenWidth - 32;

const ProgressCharts: React.FC<ProgressChartsProps> = ({
  workoutLog,
  exercises,
  selectedExerciseId,
  onExerciseSelect,
}) => {
  const { theme } = useTheme();
  const [selectedChart, setSelectedChart] = useState<ChartType>('weight');
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>('3M');
  const [isLoading, setIsLoading] = useState(false);

  const chartTypes = [
    { id: 'weight' as ChartType, label: 'Max Weight', icon: 'barbell' },
    { id: 'volume' as ChartType, label: 'Volume', icon: 'trending-up' },
    { id: 'frequency' as ChartType, label: 'Frequency', icon: 'calendar' },
    { id: 'duration' as ChartType, label: 'Duration', icon: 'time' },
  ];

  const timeRanges = [
    { id: '1M' as TimeRange, label: '1M', days: 30 },
    { id: '3M' as TimeRange, label: '3M', days: 90 },
    { id: '6M' as TimeRange, label: '6M', days: 180 },
    { id: '1Y' as TimeRange, label: '1Y', days: 365 },
  ];

  const getFilteredWorkoutLog = () => {
    const cutoffDate = new Date();
    const selectedRange = timeRanges.find(r => r.id === selectedTimeRange);
    cutoffDate.setDate(cutoffDate.getDate() - (selectedRange?.days || 90));
    
    return Object.entries(workoutLog)
      .filter(([date]) => new Date(date) >= cutoffDate)
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime());
  };

  const getExerciseProgress = (exerciseId: string) => {
    const filteredLog = getFilteredWorkoutLog();
    
    return filteredLog
      .map(([date, logItem]) => {
        const exerciseData = logItem.exerciseData.find(ex => ex.exercise_id === exerciseId);
        if (!exerciseData) return null;

        const maxWeight = exerciseData.sets
          .filter(set => set.weight && set.weight > 0)
          .reduce((max, set) => Math.max(max, set.weight as number), 0);

        const totalVolume = exerciseData.sets
          .filter(set => set.weight && set.reps && set.weight > 0 && set.reps > 0)
          .reduce((total, set) => total + ((set.weight as number) * (set.reps as number)), 0);

        const totalDuration = exerciseData.sets
          .filter(set => set.duration && set.duration > 0)
          .reduce((total, set) => total + (set.duration as number), 0);

        return {
          date,
          maxWeight,
          totalVolume,
          totalSets: exerciseData.sets.length,
          totalDuration: totalDuration / 60, // Convert to minutes
        };
      })
      .filter(Boolean);
  };

  const generateChartData = () => {
    if (!selectedExerciseId) {
      return generateOverallChartData();
    }

    const progressData = getExerciseProgress(selectedExerciseId);
    if (progressData.length === 0) return null;

    const labels = progressData.map(item => {
      const date = new Date(item!.date);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    });

    let data: number[] = [];
    let suffix = '';

    switch (selectedChart) {
      case 'weight':
        data = progressData.map(item => item!.maxWeight);
        suffix = 'lbs';
        break;
      case 'volume':
        data = progressData.map(item => item!.totalVolume);
        suffix = 'lbs';
        break;
      case 'frequency':
        data = progressData.map(item => item!.totalSets);
        suffix = 'sets';
        break;
      case 'duration':
        data = progressData.map(item => item!.totalDuration);
        suffix = 'min';
        break;
    }

    return {
      labels: labels.slice(-10), // Show last 10 data points
      datasets: [{
        data: data.slice(-10),
        color: (opacity = 1) => theme.colors.accent,
        strokeWidth: 3,
      }],
      suffix,
    };
  };

  const generateOverallChartData = () => {
    const filteredLog = getFilteredWorkoutLog();
    
    if (selectedChart === 'frequency') {
      // Weekly workout frequency
      const weeklyData = new Map<string, number>();
      
      filteredLog.forEach(([date, logItem]) => {
        const weekStart = new Date(date);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        const weekKey = weekStart.toISOString().split('T')[0];
        
        weeklyData.set(weekKey, (weeklyData.get(weekKey) || 0) + 1);
      });

      const sortedWeeks = Array.from(weeklyData.entries())
        .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
        .slice(-12); // Last 12 weeks

      return {
        labels: sortedWeeks.map(([date]) => {
          const d = new Date(date);
          return `${d.getMonth() + 1}/${d.getDate()}`;
        }),
        datasets: [{
          data: sortedWeeks.map(([, count]) => count),
          color: (opacity = 1) => theme.colors.accent,
          strokeWidth: 3,
        }],
        suffix: 'workouts',
      };
    }

    // Muscle group distribution (pie chart data)
    if (selectedChart === 'volume') {
      const muscleGroupCounts = new Map<string, number>();
      
      filteredLog.forEach(([, logItem]) => {
        logItem.exerciseData.forEach(exerciseData => {
          const muscleGroups = exerciseData.exercise?.muscleGroups || [exerciseData.exercise?.muscleGroup || 'Other'];
          muscleGroups.forEach(muscle => {
            muscleGroupCounts.set(muscle, (muscleGroupCounts.get(muscle) || 0) + 1);
          });
        });
      });

      const sortedMuscles = Array.from(muscleGroupCounts.entries())
        .sort(([, a], [, b]) => b - a)
        .slice(0, 6);

      return {
        pieData: sortedMuscles.map(([name, count], index) => ({
          name,
          count,
          color: getColorForIndex(index),
          legendFontColor: theme.colors.text,
          legendFontSize: 12,
        })),
      };
    }

    return null;
  };

  const getColorForIndex = (index: number): string => {
    const colors = [
      theme.colors.accent,
      '#FF6B6B',
      '#4ECDC4',
      '#45B7D1',
      '#96CEB4',
      '#FECA57',
    ];
    return colors[index % colors.length];
  };

  const renderChart = () => {
    const chartData = generateChartData();
    
    if (!chartData) {
      return (
        <View style={styles.emptyChart}>
          <Ionicons name="bar-chart-outline" size={48} color={theme.colors.textLight} />
          <Text style={[styles.emptyChartText, { color: theme.colors.textLight }]}>
            No data available
          </Text>
          <Text style={[styles.emptyChartSubtext, { color: theme.colors.textLight }]}>
            Complete more workouts to see your progress
          </Text>
        </View>
      );
    }

    if (chartData.pieData) {
      return (
        <PieChart
          data={chartData.pieData}
          width={chartWidth}
          height={220}
          chartConfig={{
            color: (opacity = 1) => theme.colors.accent,
          }}
          accessor="count"
          backgroundColor="transparent"
          paddingLeft="15"
          center={[10, 50]}
          absolute
        />
      );
    }

    const chartConfig = {
      backgroundColor: theme.colors.surface,
      backgroundGradientFrom: theme.colors.surface,
      backgroundGradientTo: theme.colors.surface,
      decimalPlaces: selectedChart === 'duration' ? 1 : 0,
      color: (opacity = 1) => theme.colors.accent,
      labelColor: (opacity = 1) => theme.colors.textLight,
      style: {
        borderRadius: 12,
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
    };

    return (
      <LineChart
        data={chartData}
        width={chartWidth}
        height={220}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
        withInnerLines={false}
        withOuterLines={true}
        withVerticalLines={true}
        withHorizontalLines={true}
        fromZero={false}
      />
    );
  };

  const renderExerciseSelector = () => {
    const exercisesWithData = exercises.filter(exercise =>
      Object.values(workoutLog).some(logItem =>
        logItem.exerciseData.some(ex => ex.exercise_id === exercise._id)
      )
    );

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.exerciseSelector}
      >
        <TouchableOpacity
          style={[
            styles.exerciseOption,
            {
              backgroundColor: !selectedExerciseId ? theme.colors.accent : theme.colors.surface,
            }
          ]}
          onPress={() => onExerciseSelect?.('')}
        >
          <Text style={[
            styles.exerciseOptionText,
            {
              color: !selectedExerciseId ? theme.colors.accentText : theme.colors.text,
            }
          ]}>
            Overall
          </Text>
        </TouchableOpacity>

        {exercisesWithData.map(exercise => (
          <TouchableOpacity
            key={exercise._id}
            style={[
              styles.exerciseOption,
              {
                backgroundColor: selectedExerciseId === exercise._id ? theme.colors.accent : theme.colors.surface,
              }
            ]}
            onPress={() => onExerciseSelect?.(exercise._id)}
          >
            <Text
              style={[
                styles.exerciseOptionText,
                {
                  color: selectedExerciseId === exercise._id ? theme.colors.accentText : theme.colors.text,
                }
              ]}
              numberOfLines={1}
            >
              {exercise.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {/* Exercise Selector */}
      {renderExerciseSelector()}

      {/* Chart Type Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chartTypeSelector}
      >
        {chartTypes.map(type => (
          <TouchableOpacity
            key={type.id}
            style={[
              styles.chartTypeOption,
              {
                backgroundColor: selectedChart === type.id ? theme.colors.accent : theme.colors.surface,
              }
            ]}
            onPress={() => setSelectedChart(type.id)}
          >
            <Ionicons
              name={type.icon as any}
              size={16}
              color={selectedChart === type.id ? theme.colors.accentText : theme.colors.text}
            />
            <Text style={[
              styles.chartTypeText,
              {
                color: selectedChart === type.id ? theme.colors.accentText : theme.colors.text,
              }
            ]}>
              {type.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Time Range Selector */}
      <View style={styles.timeRangeSelector}>
        {timeRanges.map(range => (
          <TouchableOpacity
            key={range.id}
            style={[
              styles.timeRangeOption,
              {
                backgroundColor: selectedTimeRange === range.id ? theme.colors.accent : 'transparent',
              }
            ]}
            onPress={() => setSelectedTimeRange(range.id)}
          >
            <Text style={[
              styles.timeRangeText,
              {
                color: selectedTimeRange === range.id ? theme.colors.accentText : theme.colors.text,
              }
            ]}>
              {range.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Chart */}
      <View style={[styles.chartContainer, { backgroundColor: theme.colors.card }]}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.accent} />
            <Text style={[styles.loadingText, { color: theme.colors.textLight }]}>
              Loading chart...
            </Text>
          </View>
        ) : (
          renderChart()
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  exerciseSelector: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  exerciseOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: 'center',
  },
  exerciseOptionText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  chartTypeSelector: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  chartTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
  },
  chartTypeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  timeRangeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 4,
  },
  timeRangeOption: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  timeRangeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartContainer: {
    margin: 16,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  chart: {
    borderRadius: 12,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 64,
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  emptyChart: {
    alignItems: 'center',
    paddingVertical: 64,
    gap: 16,
  },
  emptyChartText: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptyChartSubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
});

export default ProgressCharts;