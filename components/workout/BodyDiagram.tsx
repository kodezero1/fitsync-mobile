import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface BodyDiagramProps {
  activeMuscleGroups: string[];
  onMuscleGroupPress?: (muscleGroup: string) => void;
  size?: 'small' | 'medium' | 'large';
  interactive?: boolean;
}

interface MuscleGroupRegion {
  id: string;
  name: string;
  displayName: string;
  position: {
    top: string | number;
    left: string | number;
    width: string | number;
    height: string | number;
  };
}

const BodyDiagram: React.FC<BodyDiagramProps> = ({
  activeMuscleGroups,
  onMuscleGroupPress,
  size = 'medium',
  interactive = false,
}) => {
  const { theme } = useTheme();

  const getSizeMultiplier = () => {
    switch (size) {
      case 'small': return 0.7;
      case 'large': return 1.3;
      default: return 1;
    }
  };

  const sizeMultiplier = getSizeMultiplier();
  const baseWidth = 200 * sizeMultiplier;
  const baseHeight = 300 * sizeMultiplier;

  // Define muscle group regions on the body diagram
  const muscleRegions: MuscleGroupRegion[] = [
    {
      id: 'shoulders',
      name: 'shoulders',
      displayName: 'Shoulders',
      position: { top: '15%', left: '20%', width: '60%', height: '12%' },
    },
    {
      id: 'chest',
      name: 'chest',
      displayName: 'Chest',
      position: { top: '27%', left: '25%', width: '50%', height: '15%' },
    },
    {
      id: 'arms',
      name: 'arms',
      displayName: 'Arms',
      position: { top: '25%', left: '10%', width: '15%', height: '25%' },
    },
    {
      id: 'arms-right',
      name: 'arms',
      displayName: 'Arms',
      position: { top: '25%', left: '75%', width: '15%', height: '25%' },
    },
    {
      id: 'core',
      name: 'core',
      displayName: 'Core',
      position: { top: '42%', left: '30%', width: '40%', height: '20%' },
    },
    {
      id: 'back',
      name: 'back',
      displayName: 'Back',
      position: { top: '15%', left: '35%', width: '30%', height: '47%' },
    },
    {
      id: 'legs',
      name: 'legs',
      displayName: 'Legs',
      position: { top: '62%', left: '25%', width: '50%', height: '38%' },
    },
  ];

  const isMuscleGroupActive = (muscleGroup: string): boolean => {
    return activeMuscleGroups.some(active => 
      active.toLowerCase().includes(muscleGroup.toLowerCase()) ||
      muscleGroup.toLowerCase().includes(active.toLowerCase())
    );
  };

  const handleMusclePress = (muscleGroup: string) => {
    if (interactive && onMuscleGroupPress) {
      onMuscleGroupPress(muscleGroup);
    }
  };

  const renderMuscleRegion = (region: MuscleGroupRegion) => {
    const isActive = isMuscleGroupActive(region.name);
    
    return (
      <TouchableOpacity
        key={region.id}
        style={[
          styles.muscleRegion,
          {
            top: region.position.top,
            left: region.position.left,
            width: region.position.width,
            height: region.position.height,
            backgroundColor: isActive 
              ? theme.colors.accent + '40' 
              : 'transparent',
            borderColor: isActive 
              ? theme.colors.accent 
              : 'transparent',
          }
        ]}
        onPress={() => handleMusclePress(region.name)}
        disabled={!interactive}
        activeOpacity={interactive ? 0.7 : 1}
      >
        {isActive && (
          <Text style={[styles.muscleLabel, { 
            color: theme.colors.accent,
            fontSize: 8 * sizeMultiplier,
          }]}>
            {region.displayName}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Body silhouette */}
      <View style={[
        styles.bodyContainer,
        {
          width: baseWidth,
          height: baseHeight,
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        }
      ]}>
        {/* Simple body shape using CSS */}
        <View style={[styles.bodyShape, {
          backgroundColor: theme.colors.background,
          borderColor: theme.colors.border,
        }]} />
        
        {/* Muscle regions overlay */}
        {muscleRegions.map(renderMuscleRegion)}
      </View>

      {/* Legend */}
      {activeMuscleGroups.length > 0 && (
        <View style={styles.legend}>
          <Text style={[styles.legendTitle, { color: theme.colors.text }]}>
            Active Muscle Groups
          </Text>
          <View style={styles.legendItems}>
            {[...new Set(activeMuscleGroups)].map((muscle, index) => (
              <View
                key={`${muscle}-${index}`}
                style={[styles.legendItem, { backgroundColor: theme.colors.surface }]}
              >
                <View style={[styles.legendDot, { backgroundColor: theme.colors.accent }]} />
                <Text style={[styles.legendText, { color: theme.colors.text }]}>
                  {muscle}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  bodyContainer: {
    position: 'relative',
    borderRadius: 20,
    borderWidth: 2,
    overflow: 'hidden',
  },
  bodyShape: {
    position: 'absolute',
    top: '10%',
    left: '30%',
    width: '40%',
    height: '85%',
    borderRadius: 15,
    borderWidth: 1,
  },
  muscleRegion: {
    position: 'absolute',
    borderRadius: 8,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  muscleLabel: {
    fontWeight: '600',
    textAlign: 'center',
  },
  legend: {
    marginTop: 16,
    alignItems: 'center',
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});

export default BodyDiagram;