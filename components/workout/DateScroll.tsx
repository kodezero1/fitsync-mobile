import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';

interface DateScrollProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  workoutDates?: string[];
  showWeeks?: number;
}

const { width: screenWidth } = Dimensions.get('window');
const itemWidth = screenWidth / 7; // 7 days per week

const DateScroll: React.FC<DateScrollProps> = ({
  selectedDate,
  onDateChange,
  workoutDates = [],
  showWeeks = 4,
}) => {
  const { theme } = useTheme();
  const [dates, setDates] = useState<Array<{
    date: string;
    day: string;
    dayNumber: number;
    isToday: boolean;
    hasWorkout: boolean;
  }>>([]);

  useEffect(() => {
    generateDates();
  }, [workoutDates, showWeeks]);

  const generateDates = () => {
    const today = new Date();
    const startDate = new Date(today.getTime() - (showWeeks * 7 - 1) * 24 * 60 * 60 * 1000);
    const endDate = new Date(today.getTime() + (showWeeks * 7) * 24 * 60 * 60 * 1000);
    
    const dateList = [];
    const current = new Date(startDate);
    
    while (current <= endDate) {
      const dateString = current.toISOString().split('T')[0];
      const isToday = dateString === today.toISOString().split('T')[0];
      const hasWorkout = workoutDates.includes(dateString);
      
      dateList.push({
        date: dateString,
        day: current.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNumber: current.getDate(),
        isToday,
        hasWorkout,
      });
      
      current.setDate(current.getDate() + 1);
    }
    
    setDates(dateList);
  };

  const handleDatePress = (date: string) => {
    onDateChange(date);
  };

  const scrollToSelected = () => {
    // Find the selected date index and scroll to it
    const selectedIndex = dates.findIndex(d => d.date === selectedDate);
    if (selectedIndex >= 0) {
      // This would need a ref to the ScrollView to implement smooth scrolling
      console.log('Scroll to index:', selectedIndex);
    }
  };

  const goToToday = () => {
    const today = new Date().toISOString().split('T')[0];
    onDateChange(today);
  };

  const renderDateItem = (item: typeof dates[0]) => {
    const isSelected = item.date === selectedDate;
    
    return (
      <TouchableOpacity
        key={item.date}
        style={[
          styles.dateItem,
          {
            backgroundColor: isSelected ? theme.colors.accent : 'transparent',
            width: itemWidth,
          }
        ]}
        onPress={() => handleDatePress(item.date)}
        activeOpacity={0.7}
      >
        <Text style={[
          styles.dayText,
          {
            color: isSelected 
              ? theme.colors.accentText 
              : item.isToday 
                ? theme.colors.accent 
                : theme.colors.textLight
          }
        ]}>
          {item.day}
        </Text>
        
        <View style={styles.dayNumberContainer}>
          <Text style={[
            styles.dayNumber,
            {
              color: isSelected 
                ? theme.colors.accentText 
                : item.isToday 
                  ? theme.colors.accent 
                  : theme.colors.text
            }
          ]}>
            {item.dayNumber}
          </Text>
          
          {item.hasWorkout && (
            <View style={[
              styles.workoutIndicator,
              {
                backgroundColor: isSelected 
                  ? theme.colors.accentText 
                  : theme.colors.accent
              }
            ]} />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card }]}>
      {/* Header with today button */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.todayButton, { backgroundColor: theme.colors.surface }]}
          onPress={goToToday}
        >
          <Ionicons name="today" size={16} color={theme.colors.accent} />
          <Text style={[styles.todayText, { color: theme.colors.accent }]}>
            Today
          </Text>
        </TouchableOpacity>
      </View>

      {/* Date scroll */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        bounces={false}
      >
        {dates.map(renderDateItem)}
      </ScrollView>

      {/* Selected date display */}
      <View style={styles.selectedDateContainer}>
        <Text style={[styles.selectedDateText, { color: theme.colors.text }]}>
          {new Date(selectedDate).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
          })}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  todayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  todayText: {
    fontSize: 12,
    fontWeight: '500',
  },
  scrollContent: {
    paddingHorizontal: 8,
  },
  dateItem: {
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  dayText: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  dayNumberContainer: {
    alignItems: 'center',
    position: 'relative',
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '600',
  },
  workoutIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
  selectedDateContainer: {
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  selectedDateText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default DateScroll;