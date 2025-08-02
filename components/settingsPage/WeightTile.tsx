import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

interface WeightTileProps {
  onWeightUpdate?: (weight: number) => void;
}

interface WeightEntry {
  weight: number;
  date: string;
}

const WeightTile: React.FC<WeightTileProps> = ({ onWeightUpdate }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [weightInput, setWeightInput] = useState('');
  const [isAddingWeight, setIsAddingWeight] = useState(false);

  // Get weight history from user data
  const weightHistory: WeightEntry[] = user?.weight || [];
  const currentWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight : 0;

  // Calculate weight progress
  const weightProgress = useMemo(() => {
    if (weightHistory.length < 2) return null;
    
    const firstWeight = weightHistory[0].weight;
    const lastWeight = weightHistory[weightHistory.length - 1].weight;
    const change = lastWeight - firstWeight;
    
    return {
      change,
      isGain: change > 0,
      isLoss: change < 0,
    };
  }, [weightHistory]);

  // Prepare chart data
  const chartData = useMemo(() => {
    if (weightHistory.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [{
          data: [0],
          strokeWidth: 2,
        }],
      };
    }

    // Get last 10 entries for chart
    const recentEntries = weightHistory.slice(-10);
    
    return {
      labels: recentEntries.map(entry => {
        const date = new Date(entry.date);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }),
      datasets: [{
        data: recentEntries.map(entry => entry.weight),
        strokeWidth: 2,
        color: (opacity = 1) => theme.colors.accent + Math.floor(opacity * 255).toString(16).padStart(2, '0'),
      }],
    };
  }, [weightHistory, theme.colors.accent]);

  const handleAddWeight = () => {
    setIsAddingWeight(true);
    setWeightInput(currentWeight > 0 ? currentWeight.toString() : '');
  };

  const handleSaveWeight = async () => {
    const weight = parseFloat(weightInput);
    
    if (isNaN(weight) || weight <= 0) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight.');
      return;
    }

    try {
      // TODO: API call to save weight
      console.log('Saving weight:', weight);
      
      if (onWeightUpdate) {
        onWeightUpdate(weight);
      }
      
      setIsAddingWeight(false);
      setWeightInput('');
    } catch (error) {
      console.error('Error saving weight:', error);
      Alert.alert('Error', 'Failed to save weight. Please try again.');
    }
  };

  const handleCancelWeight = () => {
    setIsAddingWeight(false);
    setWeightInput('');
  };

  const screenWidth = Dimensions.get('window').width;
  const chartWidth = screenWidth - 64; // Account for padding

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
          Weight
        </Text>
        
        {!isAddingWeight && (
          <TouchableOpacity
            onPress={handleAddWeight}
            style={[styles.addButton, { backgroundColor: theme.colors.accent }]}
          >
            <Ionicons name="add" size={16} color={theme.colors.accentText} />
          </TouchableOpacity>
        )}
      </View>

      {/* Weight Input */}
      {isAddingWeight && (
        <View style={styles.inputSection}>
          <View style={styles.inputRow}>
            <TextInput
              style={[
                styles.weightInput,
                {
                  color: theme.colors.text,
                  borderColor: theme.colors.accent,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  fontSize: theme.fontSize.md,
                  fontWeight: theme.fontWeight.normal,
                }
              ]}
              value={weightInput}
              onChangeText={setWeightInput}
              placeholder="Enter weight"
              placeholderTextColor={theme.colors.textLight}
              keyboardType="numeric"
              autoFocus
            />
            
            <Text style={[
              styles.unitLabel,
              {
                color: theme.colors.textLight,
                fontSize: theme.fontSize.md,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              lbs
            </Text>
          </View>
          
          <View style={styles.inputActions}>
            <TouchableOpacity
              onPress={handleCancelWeight}
              style={[styles.actionButton, { backgroundColor: theme.colors.buttonLight }]}
            >
              <Text style={[
                styles.actionButtonText,
                { 
                  color: theme.colors.text,
                  fontSize: theme.fontSize.sm,
                  fontWeight: theme.fontWeight.normal,
                }
              ]}>
                Cancel
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={handleSaveWeight}
              style={[styles.actionButton, { 
                backgroundColor: theme.colors.accent,
                marginLeft: 8,
              }]}
            >
              <Text style={[
                styles.actionButtonText,
                { 
                  color: theme.colors.accentText,
                  fontSize: theme.fontSize.sm,
                  fontWeight: theme.fontWeight.normal,
                }
              ]}>
                Save
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Current Weight & Progress */}
      {!isAddingWeight && (
        <View style={styles.weightSection}>
          {currentWeight > 0 ? (
            <>
              <Text style={[
                styles.currentWeight,
                {
                  color: theme.colors.text,
                  fontSize: theme.fontSize.xxxl, // Large display
                  fontWeight: theme.fontWeight.normal,
                }
              ]}>
                {currentWeight} <Text style={[styles.unitText, { 
                  fontSize: theme.fontSize.lg,
                  color: theme.colors.textLight,
                }]}>lbs</Text>
              </Text>
              
              {weightProgress && (
                <Text style={[
                  styles.progressText,
                  {
                    color: weightProgress.isGain ? theme.colors.success : 
                           weightProgress.isLoss ? theme.colors.danger : theme.colors.textLight,
                    fontSize: theme.fontSize.md,
                    fontWeight: theme.fontWeight.normal,
                  }
                ]}>
                  {weightProgress.isGain ? '+' : ''}{weightProgress.change.toFixed(1)} lbs total
                </Text>
              )}
            </>
          ) : (
            <Text style={[
              styles.noDataText,
              {
                color: theme.colors.textLight,
                fontSize: theme.fontSize.md,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              No weight data yet
            </Text>
          )}
        </View>
      )}

      {/* Chart */}
      {weightHistory.length > 0 && !isAddingWeight && (
        <View style={styles.chartSection}>
          <LineChart
            data={chartData}
            width={chartWidth}
            height={120}
            chartConfig={{
              backgroundColor: 'transparent',
              backgroundGradientFrom: 'transparent',
              backgroundGradientTo: 'transparent',
              decimalPlaces: 1,
              color: (opacity = 1) => theme.colors.accent + Math.floor(opacity * 255).toString(16).padStart(2, '0'),
              labelColor: (opacity = 1) => theme.colors.textLight + Math.floor(opacity * 255).toString(16).padStart(2, '0'),
              style: {
                borderRadius: 0,
              },
              propsForLabels: {
                fontSize: parseInt(theme.fontSize.xs),
              },
              propsForVerticalLabels: {
                fontSize: parseInt(theme.fontSize.xs),
              },
              propsForHorizontalLabels: {
                fontSize: parseInt(theme.fontSize.xs),
              },
            }}
            bezier
            style={styles.chart}
            withInnerLines={false}
            withOuterLines={false}
            withVerticalLines={false}
            withHorizontalLines={true}
            segments={3}
          />
        </View>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 8, // 0.5rem equivalent
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    letterSpacing: 0.5,
  },
  addButton: {
    width: 28,
    height: 28,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  inputSection: {
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  weightInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    letterSpacing: 0.5,
  },
  unitLabel: {
    letterSpacing: 0.5,
  },
  inputActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 5,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  actionButtonText: {
    letterSpacing: 0.5,
  },
  weightSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  currentWeight: {
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  unitText: {
    letterSpacing: 0.5,
  },
  progressText: {
    marginTop: 4,
    letterSpacing: 0.5,
  },
  noDataText: {
    textAlign: 'center',
    letterSpacing: 0.5,
    paddingVertical: 20,
  },
  chartSection: {
    alignItems: 'center',
    marginTop: 8,
  },
  chart: {
    borderRadius: 0,
  },
});

export default WeightTile;