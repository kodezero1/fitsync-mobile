import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import ImagePickerModal from './ImagePickerModal';
import ImageService, { ImageResult } from '../services/imageService';

interface ProfileImagePickerProps {
  imageUri?: string;
  onImageChange: (imageUri: string) => void;
  size?: number;
  editable?: boolean;
  showUploadProgress?: boolean;
  onUploadStart?: () => void;
  onUploadComplete?: (uri: string) => void;
  onUploadError?: (error: string) => void;
}

const ProfileImagePicker: React.FC<ProfileImagePickerProps> = ({
  imageUri,
  onImageChange,
  size = 120,
  editable = true,
  showUploadProgress = false,
  onUploadStart,
  onUploadComplete,
  onUploadError,
}) => {
  const { theme } = useTheme();
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleImageSelected = async (image: ImageResult) => {
    try {
      if (!ImageService.validateImage(image, 5)) { // 5MB limit
        return;
      }

      setIsUploading(true);
      onUploadStart?.();

      // In a real app, you would upload the image to your server here
      // For now, we'll just use the local URI
      const uploadedUri = image.uri;

      onImageChange(uploadedUri);
      onUploadComplete?.(uploadedUri);
    } catch (error) {
      console.error('Error handling image selection:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload image';
      onUploadError?.(errorMessage);
      Alert.alert('Upload Error', errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = () => {
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove your profile photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => onImageChange(''),
        },
      ]
    );
  };

  const renderImageContent = () => {
    if (isUploading && showUploadProgress) {
      return (
        <View style={styles.uploadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.uploadingText, { color: theme.colors.text }]}>
            Uploading...
          </Text>
        </View>
      );
    }

    if (imageUri) {
      return (
        <Image
          source={{ uri: imageUri }}
          style={[styles.profileImage, { width: size, height: size }]}
          resizeMode="cover"
        />
      );
    }

    return (
      <View style={[
        styles.placeholderContainer,
        {
          width: size,
          height: size,
          backgroundColor: theme.colors.surface,
        }
      ]}>
        <Ionicons name="person" size={size * 0.5} color={theme.colors.textLight} />
      </View>
    );
  };

  const renderEditButton = () => {
    if (!editable || isUploading) return null;

    return (
      <TouchableOpacity
        style={[styles.editButton, { backgroundColor: theme.colors.accent }]}
        onPress={() => setShowImagePicker(true)}
        activeOpacity={0.7}
      >
        <Ionicons name="camera" size={16} color={theme.colors.accentText} />
      </TouchableOpacity>
    );
  };

  const renderRemoveButton = () => {
    if (!editable || !imageUri || isUploading) return null;

    return (
      <TouchableOpacity
        style={[styles.removeButton, { backgroundColor: theme.colors.danger }]}
        onPress={handleRemoveImage}
        activeOpacity={0.7}
      >
        <Ionicons name="close" size={12} color="white" />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.imageContainer, { borderRadius: size / 2 }]}>
        {renderImageContent()}
        {renderEditButton()}
        {renderRemoveButton()}
      </View>

      <ImagePickerModal
        visible={showImagePicker}
        onClose={() => setShowImagePicker(false)}
        onImageSelected={handleImageSelected}
        title="Profile Photo"
        subtitle="Choose a photo for your profile"
        options={{
          allowsEditing: true,
          aspect: [1, 1], // Square aspect ratio for profile photos
          quality: 0.8,
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  imageContainer: {
    position: 'relative',
    overflow: 'hidden',
  },
  profileImage: {
    borderRadius: 60, // This will be overridden by the parent's borderRadius
  },
  placeholderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 60, // This will be overridden by the parent's borderRadius
  },
  uploadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 60,
  },
  uploadingText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 8,
  },
  editButton: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default ProfileImagePicker;