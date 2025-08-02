import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSpinner } from '../../components';
import { userAPI } from '../../services/api';
import OfflineStorage from '../../services/offlineStorage';
import { WorkoutLogItem, User } from '../../types';
import QuickStartScreen from './QuickStartScreen';
import DateScroll from '../../components/workout/DateScroll';

interface WorkoutLogScreenProps {
  navigation: any;
}

const WorkoutLogScreen: React.FC<WorkoutLogScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [workoutLog, setWorkoutLog] = useState<{ [date: string]: WorkoutLogItem }>({});
  const [recentWorkouts, setRecentWorkouts] = useState<Array<{ date: string; workout: WorkoutLogItem }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showQuickStart, setShowQuickStart] = useState(false);

  // Load workout log data
  const loadWorkoutLog = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Get workout log for the last 30 days
      const endDate = new Date().toISOString().split('T')[0];
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const response = await userAPI.getUserWorkoutLog(user.id, startDate, endDate);
      
      if (response.data) {
        // Merge online data with offline data
        const onlineWorkoutLog = response.data.workoutLog || {};
        const combinedWorkoutLog = await OfflineStorage.getCombinedWorkoutLog(onlineWorkoutLog);
        
        setWorkoutLog(combinedWorkoutLog);
        
        // Extract recent workouts (last 7 days with workouts - include both completed and in-progress)
        const recentEntries = Object.entries(combinedWorkoutLog)
          .filter(([date, workout]) => workout.exerciseData && workout.exerciseData.length > 0)
          .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
          .slice(0, 7)
          .map(([date, workout]) => ({ date, workout }));
        
        setRecentWorkouts(recentEntries);
        
        console.log(`Loaded ${Object.keys(combinedWorkoutLog).length} workout log entries, ${recentEntries.length} recent workouts`);
      }
    } catch (error) {
      console.error('Error loading workout log:', error);
      
      // Fallback to offline data only
      try {
        const offlineWorkoutLog = await OfflineStorage.getOfflineWorkoutLog();
        if (Object.keys(offlineWorkoutLog).length > 0) {
          setWorkoutLog(offlineWorkoutLog);
          
          const recentEntries = Object.entries(offlineWorkoutLog)
            .filter(([date, workout]) => workout.exerciseData && workout.exerciseData.length > 0)
            .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
            .slice(0, 7)
            .map(([date, workout]) => ({ date, workout }));
          
          setRecentWorkouts(recentEntries);
          console.log('Loaded offline workout data only');
        } else {
          Alert.alert('Error', 'Failed to load workout log. Please check your connection and try again.');
        }
      } catch (offlineError) {
        console.error('Error loading offline workout log:', offlineError);
        Alert.alert('Error', 'Failed to load workout log. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWorkoutLog();
    setRefreshing(false);
  };

  // Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadWorkoutLog();
    }, [user])
  );

  const todaysWorkout = workoutLog[selectedDate];
  const hasWorkoutToday = todaysWorkout && todaysWorkout.exerciseData.length > 0;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    
    if (dateString === today.toISOString().split('T')[0]) {
      return 'Today';
    } else if (dateString === yesterday.toISOString().split('T')[0]) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'mmm', 
        day: 'numeric' 
      });
    }
  };

  const getWorkoutSummary = (workout: WorkoutLogItem) => {
    const exerciseCount = workout.exerciseData.length;
    const totalSets = workout.exerciseData.reduce((total, exercise) => total + exercise.sets.length, 0);
    return `${exerciseCount} exercises • ${totalSets} sets`;
  };

  const handleStartOnTheFlyWorkout = () => {
    navigation.navigate('LogWorkout', { 
      date: selectedDate,
      workoutName: 'Quick Workout'
    });
  };

  const handleStartPremadeWorkout = (workout: any) => {
    navigation.navigate('LogWorkout', { 
      date: selectedDate,
      workout: workout,
      workoutName: workout.name
    });
  };

  const handleStartLogItem = (logItem: WorkoutLogItem) => {
    navigation.navigate('LogWorkout', { 
      date: selectedDate,
      logItem: logItem,
      workoutName: logItem.workoutName
    });
  };

  const handleContinueWorkout = () => {
    if (todaysWorkout) {
      navigation.navigate('LogWorkout', { 
        date: selectedDate,
        logItem: todaysWorkout,
        workoutName: todaysWorkout.workoutName,
        isResuming: true
      });
    }
  };

  const handleViewWorkout = (date: string, workout: WorkoutLogItem) => {
    navigation.navigate('LogWorkout', { 
      date: date,
      logItem: workout,
      workoutName: workout.workoutName,
      isViewOnly: true
    });
  };

  if (isLoading && Object.keys(workoutLog).length === 0) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.colors.background }]}>
        <LoadingSpinner size="large" color={theme.colors.accent} />
      </View>
    );
  }

  if (showQuickStart) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => setShowQuickStart(false)}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Start Workout
          </Text>
          <View style={styles.headerSpacer} />
        </View>
        <QuickStartScreen
          onStartOnTheFlyWorkout={handleStartOnTheFlyWorkout}
          onStartPremadeWorkout={handleStartPremadeWorkout}
          onStartLogItem={handleStartLogItem}
          selectedDate={selectedDate}
        />
      </View>
    );
  }

  return (
    <LinearGradient
      colors={
        theme.type === 'light' 
          ? ['#E9E9F3', '#EBEDF5'] // Web light gradient
          : ['#272829', '#262828'] // Web dark gradient
      }
      style={styles.container}
    >
      <ScrollView 
        style={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
      {/* Date Scroll */}
      <DateScroll
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        workoutDates={Object.keys(workoutLog).filter(date => workoutLog[date]?.exerciseData?.length > 0)}
        showWeeks={2}
      />

      {/* Today's Workout Card */}
      <LinearGradient
        colors={theme.type === 'light' ? ['#DBDBE7', '#DDDDEB'] : ['#36373C', '#343641']}
        style={[styles.webCard, { 
          borderColor: theme.colors.border,
          shadowColor: theme.colors.boxShadow 
        }]}
      >
        {hasWorkoutToday ? (
          <>
            <View style={styles.workoutHeader}>
              <View style={styles.workoutInfo}>
                <Text style={[styles.workoutTitle, { color: theme.colors.text }]}>
                  {todaysWorkout.workoutName}
                </Text>
                <Text style={[styles.workoutSummary, { color: theme.colors.textLight }]}>
                  {getWorkoutSummary(todaysWorkout)}
                </Text>
              </View>
              <View style={[
                styles.statusBadge, 
                { backgroundColor: todaysWorkout.completed ? theme.colors.success : theme.colors.warning }
              ]}>
                <Text style={[styles.statusText, { color: 'white' }]}>
                  {todaysWorkout.completed ? 'Completed' : 'In Progress'}
                </Text>
              </View>
            </View>
            
            <View style={styles.workoutActions}>
              {!todaysWorkout.completed && (
                <TouchableOpacity
                  style={[styles.primaryButton, { backgroundColor: theme.colors.accent }]}
                  onPress={handleContinueWorkout}
                >
                  <Ionicons name="play" size={20} color={theme.colors.accentText} />
                  <Text style={[styles.buttonText, { color: theme.colors.accentText }]}>
                    Continue Workout
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.secondaryButton, { borderColor: theme.colors.border }]}
                onPress={() => handleViewWorkout(selectedDate, todaysWorkout)}
              >
                <Ionicons name="eye" size={20} color={theme.colors.text} />
                <Text style={[styles.buttonText, { color: theme.colors.text }]}>
                  View Details
                </Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.emptyWorkout}>
            <Ionicons name="barbell-outline" size={48} color={theme.colors.textLight} />
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              No workout yet today
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.colors.textLight }]}>
              Start a workout to track your progress
            </Text>
            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: theme.colors.accent, marginTop: 16 }]}
              onPress={() => setShowQuickStart(true)}
            >
              <Ionicons name="add" size={20} color={theme.colors.accentText} />
              <Text style={[styles.buttonText, { color: theme.colors.accentText }]}>
                Start Workout
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </LinearGradient>

      {/* Recent Workouts */}
      {recentWorkouts.length > 0 && (
        <LinearGradient
          colors={theme.type === 'light' ? ['#DBDBE7', '#DDDDEB'] : ['#36373C', '#343641']}
          style={[styles.webCard, { 
            borderColor: theme.colors.border,
            shadowColor: theme.colors.boxShadow 
          }]}
        >
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Recent Workouts
          </Text>
          {recentWorkouts.map(({ date, workout }, index) => (
            <TouchableOpacity
              key={date}
              style={[
                styles.recentWorkoutItem,
                { borderBottomColor: theme.colors.border },
                index === recentWorkouts.length - 1 && { borderBottomWidth: 0 }
              ]}
              onPress={() => handleViewWorkout(date, workout)}
            >
              <View style={styles.recentWorkoutInfo}>
                <Text style={[styles.recentWorkoutName, { color: theme.colors.text }]}>
                  {workout.workoutName}
                </Text>
                <Text style={[styles.recentWorkoutDate, { color: theme.colors.textLight }]}>
                  {formatDate(date)}
                </Text>
                <Text style={[styles.recentWorkoutSummary, { color: theme.colors.textLight }]}>
                  {getWorkoutSummary(workout)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
            </TouchableOpacity>
          ))}
        </LinearGradient>
      )}

      {/* Quick Actions */}
      <LinearGradient
        colors={theme.type === 'light' ? ['#DBDBE7', '#DDDDEB'] : ['#36373C', '#343641']}
        style={[styles.webCard, { 
          borderColor: theme.colors.border,
          shadowColor: theme.colors.boxShadow 
        }]}
      >
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Quick Actions
        </Text>
        <TouchableOpacity
          style={[styles.quickAction, { backgroundColor: theme.colors.surface }]}
          onPress={() => setShowQuickStart(true)}
        >
          <Ionicons name="flash" size={24} color={theme.colors.accent} />
          <View style={styles.quickActionText}>
            <Text style={[styles.quickActionTitle, { color: theme.colors.text }]}>
              Start New Workout
            </Text>
            <Text style={[styles.quickActionSubtitle, { color: theme.colors.textLight }]}>
              Begin tracking a new workout session
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.textLight} />
        </TouchableOpacity>
      </LinearGradient>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  dateHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  dateText: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  dateSubtext: {
    fontSize: 14,
    marginTop: 4,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  workoutSummary: {
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  workoutActions: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyWorkout: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  recentWorkoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  recentWorkoutInfo: {
    flex: 1,
  },
  recentWorkoutName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  recentWorkoutDate: {
    fontSize: 12,
    marginBottom: 2,
  },
  recentWorkoutSummary: {
    fontSize: 12,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    gap: 16,
  },
  quickActionText: {
    flex: 1,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  quickActionSubtitle: {
    fontSize: 12,
  },
  
  // Web-style components
  scrollContent: {
    flex: 1,
    padding: 16,
  },
  webCard: {
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
});

export default WorkoutLogScreen;