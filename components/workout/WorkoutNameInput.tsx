import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { WorkoutLogItem } from '../../types';

interface WorkoutNameInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onCopyPreviousWorkout?: (workoutLogItem: WorkoutLogItem) => void;
  placeholder?: string;
  disabled?: boolean;
}

interface PreviousWorkout {
  date: string;
  workoutName: string;
  exerciseCount: number;
  logItem: WorkoutLogItem;
}

const WorkoutNameInput: React.FC<WorkoutNameInputProps> = ({
  value,
  onChangeText,
  onCopyPreviousWorkout,
  placeholder = "Workout name...",
  disabled = false,
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [suggestions, setSuggestions] = useState<PreviousWorkout[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (isEditing && value.length > 0) {
      loadSuggestions(value);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [value, isEditing, user]);

  const loadSuggestions = (searchText: string) => {
    if (!user?.workoutLog) return;

    const workoutLog = user.workoutLog;
    const today = new Date().toISOString().split('T')[0];
    const searchLower = searchText.toLowerCase();

    const previousWorkouts: PreviousWorkout[] = [];

    Object.entries(workoutLog).forEach(([date, logItem]) => {
      if (date === today) return; // Skip today's workout
      
      const workoutName = logItem.workoutName || '';
      if (workoutName.toLowerCase().includes(searchLower) && logItem.exerciseData.length > 0) {
        previousWorkouts.push({
          date,
          workoutName,
          exerciseCount: logItem.exerciseData.length,
          logItem,
        });
      }
    });

    // Sort by date (most recent first) and limit to 5 suggestions
    const sortedSuggestions = previousWorkouts
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    setSuggestions(sortedSuggestions);
    setShowSuggestions(sortedSuggestions.length > 0);
  };

  const handleFocus = () => {
    setIsEditing(true);
    if (value.length > 0) {
      loadSuggestions(value);
    }
  };

  const handleBlur = () => {
    // Delay hiding suggestions to allow for tap
    setTimeout(() => {
      setIsEditing(false);
      setShowSuggestions(false);
    }, 150);
  };

  const handleSuggestionPress = (suggestion: PreviousWorkout) => {
    if (onCopyPreviousWorkout) {
      Alert.alert(
        'Copy Previous Workout',
        `Do you want to copy the workout "${suggestion.workoutName}" from ${formatDate(suggestion.date)}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Copy Workout',
            onPress: () => {
              onCopyPreviousWorkout(suggestion.logItem);
              setIsEditing(false);
              setShowSuggestions(false);
              Keyboard.dismiss();
            },
          },
          {
            text: 'Just Name',
            onPress: () => {
              onChangeText(suggestion.workoutName);
              setIsEditing(false);
              setShowSuggestions(false);
              Keyboard.dismiss();
            },
          },
        ]
      );
    } else {
      onChangeText(suggestion.workoutName);
      setIsEditing(false);
      setShowSuggestions(false);
      Keyboard.dismiss();
    }
  };

  const handleClearText = () => {
    onChangeText('');
    inputRef.current?.focus();
  };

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
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  const renderSuggestion = ({ item }: { item: PreviousWorkout }) => (
    <TouchableOpacity
      style={[styles.suggestionItem, { backgroundColor: theme.colors.surface }]}
      onPress={() => handleSuggestionPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.suggestionContent}>
        <Text style={[styles.suggestionName, { color: theme.colors.text }]}>
          {item.workoutName}
        </Text>
        <View style={styles.suggestionMeta}>
          <Text style={[styles.suggestionDate, { color: theme.colors.textLight }]}>
            {formatDate(item.date)}
          </Text>
          <Text style={[styles.suggestionCount, { color: theme.colors.textLight }]}>
            {item.exerciseCount} exercises
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={16} color={theme.colors.textLight} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        {!isEditing && value ? (
          <TouchableOpacity
            style={styles.displayContainer}
            onPress={() => {
              setIsEditing(true);
              inputRef.current?.focus();
            }}
            disabled={disabled}
          >
            <Text style={[styles.displayText, { color: theme.colors.text }]}>
              {value}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.editingContainer}>
            <TextInput
              ref={inputRef}
              style={[
                styles.textInput,
                {
                  color: theme.colors.text,
                  backgroundColor: theme.colors.surface,
                  borderColor: isEditing ? theme.colors.accent : theme.colors.border,
                }
              ]}
              value={value}
              onChangeText={onChangeText}
              onFocus={handleFocus}
              onBlur={handleBlur}
              placeholder={placeholder}
              placeholderTextColor={theme.colors.textLight}
              autoCapitalize="words"
              returnKeyType="done"
              editable={!disabled}
              autoCorrect={false}
            />
            {value.length > 0 && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={handleClearText}
              >
                <Ionicons name="close-circle" size={20} color={theme.colors.textLight} />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {/* Suggestions List */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={[
          styles.suggestionsContainer,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
            shadowColor: theme.colors.text,
          }
        ]}>
          <FlatList
            data={suggestions}
            renderItem={renderSuggestion}
            keyExtractor={(item) => item.date}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 1,
  },
  inputContainer: {
    marginVertical: 8,
  },
  displayContainer: {
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  displayText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  editingContainer: {
    position: 'relative',
  },
  textInput: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  clearButton: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -10 }],
  },
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    borderRadius: 8,
    borderWidth: 1,
    maxHeight: 200,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 1000,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  suggestionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  suggestionDate: {
    fontSize: 12,
  },
  suggestionCount: {
    fontSize: 12,
  },
});

export default WorkoutNameInput;