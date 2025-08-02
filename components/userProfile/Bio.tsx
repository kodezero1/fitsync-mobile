import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { User } from '../../types';

interface BioProps {
  user: User;
  isOwnProfile?: boolean;
  onBioUpdate?: (newBio: string) => void;
}

const Bio: React.FC<BioProps> = ({ user, isOwnProfile = false, onBioUpdate }) => {
  const { theme } = useTheme();
  const { user: currentUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [bioText, setBioText] = useState(user.bio || '');
  const [originalBio, setOriginalBio] = useState(user.bio || '');

  const handleEditPress = () => {
    setOriginalBio(bioText);
    setIsEditing(true);
  };

  const handleSavePress = async () => {
    try {
      // TODO: API call to save bio
      console.log('Saving bio:', bioText);
      
      if (onBioUpdate) {
        onBioUpdate(bioText);
      }
      
      setIsEditing(false);
      // Show success feedback
    } catch (error) {
      console.error('Error saving bio:', error);
      Alert.alert('Error', 'Failed to save bio. Please try again.');
    }
  };

  const handleCancelPress = () => {
    setBioText(originalBio);
    setIsEditing(false);
  };

  // Don't render if user preferences hide bio and it's not own profile
  if (!isOwnProfile && user.preferences && !user.preferences.showProfileBio) {
    return null;
  }

  const placeholder = "Add a summary about your fitness experience...";
  const showContent = bioText.trim() || isEditing || isOwnProfile;

  if (!showContent) {
    return null;
  }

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
          Bio
        </Text>
        
        {isOwnProfile && !isEditing && (
          <TouchableOpacity
            onPress={handleEditPress}
            style={[styles.editButton, { backgroundColor: theme.colors.buttonLight }]}
          >
            <Ionicons name="pencil" size={14} color={theme.colors.textLight} />
          </TouchableOpacity>
        )}
        
        {isEditing && (
          <View style={styles.editActions}>
            <TouchableOpacity
              onPress={handleCancelPress}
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
              onPress={handleSavePress}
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
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {isEditing ? (
          <TextInput
            style={[
              styles.textInput,
              {
                color: theme.colors.text,
                borderColor: theme.colors.accent,
                backgroundColor: 'transparent',
                fontSize: theme.fontSize.md,
                fontWeight: theme.fontWeight.normal,
              }
            ]}
            value={bioText}
            onChangeText={setBioText}
            placeholder={placeholder}
            placeholderTextColor={theme.colors.textLight}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            autoFocus
          />
        ) : (
          <Text style={[
            styles.bioText,
            {
              color: bioText.trim() ? theme.colors.text : theme.colors.textLight,
              fontSize: theme.fontSize.md,
              fontWeight: theme.fontWeight.normal,
              letterSpacing: theme.letterSpacing.normal,
            }
          ]}>
            {bioText.trim() || (isOwnProfile ? placeholder : '')}
          </Text>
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
  editButton: {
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
  editActions: {
    flexDirection: 'row',
    alignItems: 'center',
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
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 5,
    padding: 12,
    minHeight: 80,
    lineHeight: 20,
    letterSpacing: 0.5,
  },
  bioText: {
    lineHeight: 20,
    whiteSpace: 'pre-wrap', // Preserve line breaks
  },
});

export default Bio;