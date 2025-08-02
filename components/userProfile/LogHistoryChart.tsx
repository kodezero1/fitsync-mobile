import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { WorkoutLogItem } from '../../types';

interface LogHistoryChartProps {
  workoutLog?: { [date: string]: WorkoutLogItem };
  accountCreated: string;
}

interface DayData {
  date: string;
  hasWorkout: boolean;
  isCreationDate: boolean;
  dayOfWeek: number;
  weekIndex: number;
}

const LogHistoryChart: React.FC<LogHistoryChartProps> = ({ 
  workoutLog = {}, 
  accountCreated 
}) => {
  const { theme } = useTheme();
  const scrollViewRef = useRef<ScrollView>(null);

  // Generate chart data for the past year
  const chartData = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setFullYear(endDate.getFullYear() - 1);
    
    const days: DayData[] = [];
    
    // Safely handle accountCreated date
    let creationDate = '';
    if (accountCreated) {
      try {
        const parsedDate = new Date(accountCreated);
        if (!isNaN(parsedDate.getTime())) {
          creationDate = parsedDate.toISOString().split('T')[0];
        }
      } catch (error) {
        console.warn('Invalid accountCreated date:', accountCreated);
      }
    }
    
    // Start from the Sunday of the week containing our start date
    const firstSunday = new Date(startDate);
    firstSunday.setDate(startDate.getDate() - startDate.getDay());
    
    let currentDate = new Date(firstSunday);
    let weekIndex = 0;
    
    // Generate 53 weeks of data (371 days)
    while (weekIndex < 53) {
      for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
        const dateString = currentDate.toISOString().split('T')[0];
        const hasWorkout = workoutLog[dateString]?.completed || false;
        const isCreationDate = dateString === creationDate;
        
        days.push({
          date: dateString,
          hasWorkout,
          isCreationDate,
          dayOfWeek,
          weekIndex,
        });
        
        currentDate.setDate(currentDate.getDate() + 1);
      }
      weekIndex++;
    }
    
    return days;
  }, [workoutLog, accountCreated]);

  // Generate month labels
  const monthLabels = useMemo(() => {
    const labels: { month: string; weekIndex: number }[] = [];
    const currentDate = new Date();
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate);
      date.setMonth(currentDate.getMonth() - (11 - i));
      
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      const weekIndex = Math.floor(i * 4.33); // Approximate weeks per month
      
      labels.push({ month: monthName, weekIndex });
    }
    
    return labels;
  }, []);

  // Auto-scroll to current date on mount
  useEffect(() => {
    setTimeout(() => {
      if (scrollViewRef.current) {
        // Scroll to roughly the end (current date)
        scrollViewRef.current.scrollToEnd({ animated: true });
      }
    }, 100);
  }, []);

  const getDayStyle = (day: DayData) => {
    let backgroundColor = theme.colors.medOpacity; // Default for no workout
    
    if (day.hasWorkout) {
      backgroundColor = theme.colors.accent;
    }
    
    const style = {
      backgroundColor,
      borderWidth: day.isCreationDate ? 1 : 0,
      borderColor: day.isCreationDate ? theme.colors.text : 'transparent',
    };
    
    return style;
  };

  return (
    <View style={styles.container}>
      {/* Month Labels */}
      <View style={styles.monthLabels}>
        {monthLabels.map((label, index) => (
          <Text
            key={index}
            style={[
              styles.monthLabel,
              {
                color: theme.colors.textLight,
                fontSize: theme.fontSize.xs,
                fontWeight: theme.fontWeight.normal,
                left: label.weekIndex * 12, // 12px per week
              }
            ]}
          >
            {label.month}
          </Text>
        ))}
      </View>

      <View style={styles.chartWrapper}>
        {/* Day Labels */}
        <View style={styles.dayLabels}>
          <Text style={[
            styles.dayLabel,
            { color: theme.colors.textLight, fontSize: theme.fontSize.xs }
          ]}>
            M
          </Text>
          <View style={styles.dayLabelSpacer} />
          <Text style={[
            styles.dayLabel,
            { color: theme.colors.textLight, fontSize: theme.fontSize.xs }
          ]}>
            W
          </Text>
          <View style={styles.dayLabelSpacer} />
          <Text style={[
            styles.dayLabel,
            { color: theme.colors.textLight, fontSize: theme.fontSize.xs }
          ]}>
            F
          </Text>
        </View>

        {/* Chart Grid */}
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.scrollView}
          contentContainerStyle={styles.chartContainer}
        >
          {/* Group days by week */}
          {Array.from({ length: 53 }, (_, weekIndex) => (
            <View key={weekIndex} style={styles.week}>
              {Array.from({ length: 7 }, (_, dayOfWeek) => {
                const dayIndex = weekIndex * 7 + dayOfWeek;
                const day = chartData[dayIndex];
                
                if (!day) return <View key={dayOfWeek} style={styles.emptyDay} />;
                
                return (
                  <TouchableOpacity
                    key={dayOfWeek}
                    style={[
                      styles.day,
                      getDayStyle(day),
                    ]}
                    onPress={() => {
                      // TODO: Show tooltip with date and workout info
                      console.log(`Date: ${day.date}, Has workout: ${day.hasWorkout}`);
                    }}
                  />
                );
              })}
            </View>
          ))}
        </ScrollView>
      </View>
      
      {/* Legend */}
      <View style={styles.legend}>
        <Text style={[
          styles.legendText,
          { color: theme.colors.textLight, fontSize: theme.fontSize.xs }
        ]}>
          Less
        </Text>
        <View style={[styles.legendDot, { backgroundColor: theme.colors.medOpacity }]} />
        <View style={[styles.legendDot, { backgroundColor: theme.colors.accent, opacity: 0.6 }]} />
        <View style={[styles.legendDot, { backgroundColor: theme.colors.accent, opacity: 0.8 }]} />
        <View style={[styles.legendDot, { backgroundColor: theme.colors.accent }]} />
        <Text style={[
          styles.legendText,
          { color: theme.colors.textLight, fontSize: theme.fontSize.xs }
        ]}>
          More
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
  },
  monthLabels: {
    position: 'relative',
    height: 16,
    marginBottom: 4,
    marginLeft: 20, // Account for day labels
  },
  monthLabel: {
    position: 'absolute',
    letterSpacing: 0.5,
  },
  chartWrapper: {
    flexDirection: 'row',
  },
  dayLabels: {
    width: 20,
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  dayLabel: {
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  dayLabelSpacer: {
    height: 10,
  },
  scrollView: {
    flex: 1,
  },
  chartContainer: {
    flexDirection: 'row',
    paddingRight: 8,
  },
  week: {
    flexDirection: 'column',
    marginRight: 2,
  },
  day: {
    width: 10,
    height: 10,
    borderRadius: 2,
    marginBottom: 2,
  },
  emptyDay: {
    width: 10,
    height: 10,
    marginBottom: 2,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 8,
    paddingRight: 8,
  },
  legendText: {
    marginHorizontal: 4,
    letterSpacing: 0.5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 2,
    marginHorizontal: 1,
  },
});

export default LogHistoryChart;