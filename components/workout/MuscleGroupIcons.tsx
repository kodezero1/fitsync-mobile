import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface MuscleGroupIconsProps {
  muscleGroups: string[];
  size?: 'small' | 'medium' | 'large';
  showLabels?: boolean;
  horizontal?: boolean;
}

const MuscleGroupIcons: React.FC<MuscleGroupIconsProps> = ({
  muscleGroups,
  size = 'medium',
  showLabels = true,
  horizontal = true,
}) => {
  const { theme } = useTheme();

  const getMuscleGroupIcon = (muscleGroup: string): string => {
    const group = muscleGroup.toLowerCase();
    
    switch (group) {
      case 'chest':
        return '💪';
      case 'back':
      case 'upper-back':
      case 'upper back':
        return '🔙';
      case 'shoulders':
      case 'shoulder':
        return '🤷‍♂️';
      case 'arms':
      case 'biceps':
      case 'triceps':
        return '💪';
      case 'forearms':
      case 'forearm':
        return '🤜';
      case 'legs':
      case 'quads':
      case 'quadriceps':
        return '🦵';
      case 'hamstrings':
        return '🏃‍♂️';
      case 'calves':
        return '🦶';
      case 'glutes':
      case 'glute':
        return '🍑';
      case 'core':
      case 'abs':
      case 'abdominals':
        return '🔥';
      case 'lower-back':
      case 'lower back':
        return '🔙';
      case 'cardio':
        return '❤️';
      case 'full body':
      case 'full-body':
        return '🏋️‍♂️';
      default:
        return '💪';
    }
  };

  const getMuscleGroupColor = (muscleGroup: string): string => {
    const group = muscleGroup.toLowerCase();
    
    switch (group) {
      case 'chest':
        return '#FF6B6B';
      case 'back':
      case 'upper-back':
      case 'upper back':
        return '#4ECDC4';
      case 'shoulders':
      case 'shoulder':
        return '#45B7D1';
      case 'arms':
      case 'biceps':
      case 'triceps':
        return '#96CEB4';
      case 'forearms':
      case 'forearm':
        return '#FECA57';
      case 'legs':
      case 'quads':
      case 'quadriceps':
        return '#FF9FF3';
      case 'hamstrings':
        return '#54A0FF';
      case 'calves':
        return '#5F27CD';
      case 'glutes':
      case 'glute':
        return '#00D2D3';
      case 'core':
      case 'abs':
      case 'abdominals':
        return '#FF6348';
      case 'lower-back':
      case 'lower back':
        return '#2ED573';
      case 'cardio':
        return '#FF4757';
      case 'full body':
      case 'full-body':
        return '#3742FA';
      default:
        return theme.colors.accent;
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          iconSize: 20,
          fontSize: 10,
          padding: 6,
        };
      case 'large':
        return {
          iconSize: 32,
          fontSize: 14,
          padding: 12,
        };
      default: // medium
        return {
          iconSize: 24,
          fontSize: 12,
          padding: 8,
        };
    }
  };

  const sizeStyles = getSizeStyles();

  const renderMuscleGroup = (muscleGroup: string, index: number) => {
    const icon = getMuscleGroupIcon(muscleGroup);
    const color = getMuscleGroupColor(muscleGroup);
    
    return (
      <View
        key={`${muscleGroup}-${index}`}
        style={[
          styles.muscleGroupItem,
          {
            backgroundColor: color + '20',
            borderColor: color,
            padding: sizeStyles.padding,
            marginRight: horizontal ? 8 : 0,
            marginBottom: horizontal ? 0 : 8,
          }
        ]}
      >
        <Text style={[styles.muscleIcon, { fontSize: sizeStyles.iconSize }]}>
          {icon}
        </Text>
        
        {showLabels && (
          <Text
            style={[
              styles.muscleLabel,
              {
                color: theme.colors.text,
                fontSize: sizeStyles.fontSize,
              }
            ]}
          >
            {muscleGroup}
          </Text>
        )}
      </View>
    );
  };

  if (muscleGroups.length === 0) {
    return null;
  }

  const uniqueMuscleGroups = [...new Set(muscleGroups)];

  if (horizontal) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalContainer}
        style={styles.container}
      >
        {uniqueMuscleGroups.map(renderMuscleGroup)}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.container, styles.verticalContainer]}>
      {uniqueMuscleGroups.map(renderMuscleGroup)}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  horizontalContainer: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  verticalContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
  },
  muscleGroupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  muscleIcon: {
    textAlign: 'center',
  },
  muscleLabel: {
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});

export default MuscleGroupIcons;