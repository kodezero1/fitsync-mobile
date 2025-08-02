import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { User } from '../../types';

interface WorkoutTileListProps {
  user: User;
  isOwnProfile?: boolean;
  navigation?: any;
}

interface WorkoutTile {
  _id: string;
  name: string;
  exerciseCount: number;
  isPublic: boolean;
  createdAt: string;
}

const WorkoutTileList: React.FC<WorkoutTileListProps> = ({
  user,
  isOwnProfile = false,
  navigation,
}) => {
  const { theme } = useTheme();

  // Mock workout data - in real app, this would come from API
  const workouts: WorkoutTile[] = user.savedWorkouts?.map((workoutId, index) => ({
    _id: workoutId,
    name: `Workout ${index + 1}`,
    exerciseCount: Math.floor(Math.random() * 8) + 3, // 3-10 exercises
    isPublic: Math.random() > 0.5,
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
  })) || [];

  const handleAddWorkout = () => {
    if (navigation) {
      navigation.navigate('Builder', { screen: 'BuilderHome' });
    }
  };

  const handleWorkoutPress = (workout: WorkoutTile) => {
    // TODO: Navigate to workout detail
    console.log('Open workout:', workout.name);
  };

  const renderWorkoutItem = ({ item }: { item: WorkoutTile }) => (
    <TouchableOpacity
      onPress={() => handleWorkoutPress(item)}
      style={[styles.workoutItem, { borderBottomColor: theme.colors.border }]}
    >
      <View style={styles.workoutInfo}>
        <Text style={[
          styles.workoutName,
          {
            color: theme.colors.text,
            fontSize: theme.fontSize.md,
            fontWeight: theme.fontWeight.normal,
          }
        ]}>
          {item.name}
        </Text>
        <Text style={[
          styles.workoutDetails,
          {
            color: theme.colors.textLight,
            fontSize: theme.fontSize.sm,
            fontWeight: theme.fontWeight.light,
          }
        ]}>
          {item.exerciseCount} exercises • {item.isPublic ? 'Public' : 'Private'}
        </Text>
      </View>
      
      <Ionicons 
        name="chevron-forward" 
        size={16} 
        color={theme.colors.textLight} 
      />
    </TouchableOpacity>
  );

  return (
    <LinearGradient
      colors={theme.colors.profileGradient}
      style={[styles.container, { 
        borderColor: theme.colors.border,
        shadowColor: theme.colors.boxShadow 
      }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[
          styles.title,
          {
            color: theme.colors.text,
            fontSize: theme.fontSize.lg,
            fontWeight: theme.fontWeight.normal,
            letterSpacing: theme.letterSpacing.wide,
          }
        ]}>
          Workouts
        </Text>
        
        {isOwnProfile && (
          <TouchableOpacity
            onPress={handleAddWorkout}
            style={[styles.addButton, { backgroundColor: theme.colors.accent }]}
          >
            <Ionicons name="add" size={16} color={theme.colors.accentText} />
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      <View style={[styles.content, { backgroundColor: theme.colors.darkBg }]}>
        {workouts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={[
              styles.emptyText,
              {
                color: theme.colors.textLight,
                fontSize: theme.fontSize.md,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              None
            </Text>
          </View>
        ) : (
          <FlatList
            data={workouts}
            renderItem={renderWorkoutItem}
            keyExtractor={(item) => item._id}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false} // Let parent handle scrolling
            style={styles.list}
          />
        )}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 0, // No radius for connected components
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopWidth: 0, // Connect to component above
    borderBottomWidth: 0, // Connect to component below
    shadowOffset: { width: 0, height: 0 }, // No shadow for connected components
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    marginBottom: 0, // No gap between connected components
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    letterSpacing: 0.5,
  },
  addButton: {
    width: 24,
    height: 24,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  content: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    minHeight: 60,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyText: {
    letterSpacing: 0.5,
  },
  list: {
    maxHeight: 200, // Limit height to prevent excessive scrolling
  },
  workoutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  workoutDetails: {
    letterSpacing: 0.5,
  },
});

export default WorkoutTileList;