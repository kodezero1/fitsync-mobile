import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { userAPI } from '../../services/api';

interface WorkoutNote {
  date: string;
  note: string;
  workoutName: string;
}

interface WorkoutNotesHistoryProps {
  visible: boolean;
  onClose: () => void;
  onNoteSelect?: (note: string) => void;
}

const { height: screenHeight } = Dimensions.get('window');

const WorkoutNotesHistory: React.FC<WorkoutNotesHistoryProps> = ({
  visible,
  onClose,
  onNoteSelect,
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [notes, setNotes] = useState<WorkoutNote[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<WorkoutNote[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (visible) {
      loadWorkoutNotes();
    }
  }, [visible]);

  useEffect(() => {
    filterNotes();
  }, [notes, searchTerm]);

  const loadWorkoutNotes = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Get workout log for the last 6 months
      const endDate = new Date().toISOString().split('T')[0];
      const startDate = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const response = await userAPI.getUserWorkoutLog(user.id, startDate, endDate);
      
      if (response.data && response.data.workoutLog) {
        const workoutNotes: WorkoutNote[] = [];
        
        Object.entries(response.data.workoutLog).forEach(([date, logItem]: [string, any]) => {
          if (logItem.workoutNote && logItem.workoutNote.trim()) {
            workoutNotes.push({
              date,
              note: logItem.workoutNote.trim(),
              workoutName: logItem.workoutName || 'Unnamed Workout',
            });
          }
        });

        // Sort by date (most recent first)
        workoutNotes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setNotes(workoutNotes);
      }
    } catch (error) {
      console.error('Error loading workout notes:', error);
      Alert.alert('Error', 'Failed to load workout notes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const filterNotes = () => {
    if (!searchTerm.trim()) {
      setFilteredNotes(notes);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = notes.filter(note =>
      note.note.toLowerCase().includes(searchLower) ||
      note.workoutName.toLowerCase().includes(searchLower)
    );
    
    setFilteredNotes(filtered);
  };

  const handleNotePress = (note: WorkoutNote) => {
    if (onNoteSelect) {
      Alert.alert(
        'Use This Note',
        'Do you want to use this note for your current workout?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Use Note',
            onPress: () => {
              onNoteSelect(note.note);
              onClose();
            },
          },
        ]
      );
    }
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
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  const renderNoteItem = (note: WorkoutNote, index: number) => (
    <TouchableOpacity
      key={`${note.date}-${index}`}
      style={[styles.noteItem, { backgroundColor: theme.colors.surface }]}
      onPress={() => handleNotePress(note)}
      activeOpacity={0.7}
    >
      <View style={styles.noteHeader}>
        <Text style={[styles.workoutName, { color: theme.colors.text }]}>
          {note.workoutName}
        </Text>
        <Text style={[styles.noteDate, { color: theme.colors.textLight }]}>
          {formatDate(note.date)}
        </Text>
      </View>
      
      <Text
        style={[styles.noteText, { color: theme.colors.textLight }]}
        numberOfLines={3}
      >
        {note.note}
      </Text>
      
      {onNoteSelect && (
        <View style={styles.noteAction}>
          <Ionicons name="chevron-forward" size={16} color={theme.colors.textLight} />
        </View>
      )}
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="document-text-outline" size={48} color={theme.colors.textLight} />
      <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
        {searchTerm ? 'No notes found' : 'No workout notes yet'}
      </Text>
      <Text style={[styles.emptyStateSubtitle, { color: theme.colors.textLight }]}>
        {searchTerm 
          ? 'Try adjusting your search terms'
          : 'Start adding notes to your workouts to see them here'
        }
      </Text>
    </View>
  );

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
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Workout Notes History
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <View style={[styles.searchInputContainer, { backgroundColor: theme.colors.surface }]}>
            <Ionicons name="search" size={20} color={theme.colors.textLight} />
            <TextInput
              style={[styles.searchInput, { color: theme.colors.text }]}
              placeholder="Search notes..."
              placeholderTextColor={theme.colors.textLight}
              value={searchTerm}
              onChangeText={setSearchTerm}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchTerm.length > 0 && (
              <TouchableOpacity onPress={() => setSearchTerm('')}>
                <Ionicons name="close-circle" size={20} color={theme.colors.textLight} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Notes List */}
        <ScrollView
          style={styles.notesList}
          contentContainerStyle={styles.notesListContent}
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={[styles.loadingText, { color: theme.colors.textLight }]}>
                Loading notes...
              </Text>
            </View>
          ) : filteredNotes.length > 0 ? (
            <>
              <Text style={[styles.notesCount, { color: theme.colors.textLight }]}>
                {filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''} found
              </Text>
              {filteredNotes.map(renderNoteItem)}
            </>
          ) : (
            renderEmptyState()
          )}
        </ScrollView>

        {/* Usage Tip */}
        {onNoteSelect && (
          <View style={[styles.tipContainer, { backgroundColor: theme.colors.card }]}>
            <Ionicons name="information-circle" size={16} color={theme.colors.accent} />
            <Text style={[styles.tipText, { color: theme.colors.textLight }]}>
              Tap a note to use it in your current workout
            </Text>
          </View>
        )}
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 32,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  notesList: {
    flex: 1,
  },
  notesListContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  notesCount: {
    fontSize: 12,
    marginBottom: 16,
    textAlign: 'center',
  },
  noteItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    position: 'relative',
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  workoutName: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  noteDate: {
    fontSize: 12,
  },
  noteText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  noteAction: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: -8 }],
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  loadingText: {
    fontSize: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
    gap: 8,
  },
  tipText: {
    fontSize: 12,
    flex: 1,
  },
});

export default WorkoutNotesHistory;