import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Modal,
  Alert,
  Dimensions,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import ImagePickerModal from './ImagePickerModal';
import ImageService, { ImageResult } from '../services/imageService';

interface ProgressPhoto {
  id: string;
  uri: string;
  date: string;
  notes?: string;
  weight?: number;
  measurements?: {
    chest?: number;
    waist?: number;
    hips?: number;
    arms?: number;
    thighs?: number;
  };
}

interface ProgressPhotoGalleryProps {
  photos: ProgressPhoto[];
  onPhotosChange: (photos: ProgressPhoto[]) => void;
  allowMultiple?: boolean;
  maxPhotos?: number;
  showMeasurements?: boolean;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const photoSize = (screenWidth - 48) / 3; // 3 photos per row with margins

const ProgressPhotoGallery: React.FC<ProgressPhotoGalleryProps> = ({
  photos,
  onPhotosChange,
  allowMultiple = true,
  maxPhotos = 20,
  showMeasurements = true,
}) => {
  const { theme } = useTheme();
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<ProgressPhoto | null>(null);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  const handleAddPhoto = useCallback((image: ImageResult) => {
    const newPhoto: ProgressPhoto = {
      id: `photo_${Date.now()}`,
      uri: image.uri,
      date: new Date().toISOString(),
    };

    if (allowMultiple) {
      onPhotosChange([...photos, newPhoto]);
    } else {
      onPhotosChange([newPhoto]);
    }
  }, [photos, onPhotosChange, allowMultiple]);

  const handleDeletePhoto = useCallback((photoId: string) => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this progress photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedPhotos = photos.filter(photo => photo.id !== photoId);
            onPhotosChange(updatedPhotos);
          },
        },
      ]
    );
  }, [photos, onPhotosChange]);

  const handlePhotoPress = useCallback((photo: ProgressPhoto) => {
    setSelectedPhoto(photo);
    setShowPhotoModal(true);
  }, []);

  const handleSaveToDevice = useCallback(async (photo: ProgressPhoto) => {
    try {
      await ImageService.saveImageToDevice(photo.uri, 'FitSync Progress');
    } catch (error) {
      console.error('Error saving photo to device:', error);
    }
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderPhoto = ({ item: photo }: { item: ProgressPhoto }) => (
    <TouchableOpacity
      style={[styles.photoItem, { backgroundColor: theme.colors.surface }]}
      onPress={() => handlePhotoPress(photo)}
      activeOpacity={0.7}
    >
      <Image source={{ uri: photo.uri }} style={styles.photoImage} />
      <View style={[styles.photoOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.3)' }]}>
        <Text style={styles.photoDate}>{formatDate(photo.date)}</Text>
      </View>
      
      <TouchableOpacity
        style={[styles.deleteButton, { backgroundColor: theme.colors.danger }]}
        onPress={() => handleDeletePhoto(photo.id)}
      >
        <Ionicons name="close" size={12} color="white" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderAddPhotoButton = () => {
    if (!allowMultiple && photos.length >= 1) return null;
    if (photos.length >= maxPhotos) return null;

    return (
      <TouchableOpacity
        style={[styles.addPhotoButton, { backgroundColor: theme.colors.surface }]}
        onPress={() => setShowImagePicker(true)}
        activeOpacity={0.7}
      >
        <Ionicons name="add" size={32} color={theme.colors.accent} />
        <Text style={[styles.addPhotoText, { color: theme.colors.textLight }]}>
          Add Photo
        </Text>
      </TouchableOpacity>
    );
  };

  const renderPhotoModal = () => {
    if (!selectedPhoto) return null;

    return (
      <Modal
        visible={showPhotoModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPhotoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowPhotoModal(false)}
          />
          
          <View style={[styles.photoModalContent, { backgroundColor: theme.colors.card }]}>
            {/* Header */}
            <View style={styles.photoModalHeader}>
              <Text style={[styles.photoModalTitle, { color: theme.colors.text }]}>
                Progress Photo
              </Text>
              <TouchableOpacity
                onPress={() => setShowPhotoModal(false)}
                style={styles.closeModalButton}
              >
                <Ionicons name="close" size={24} color={theme.colors.textLight} />
              </TouchableOpacity>
            </View>

            {/* Photo */}
            <View style={styles.photoModalImageContainer}>
              <Image
                source={{ uri: selectedPhoto.uri }}
                style={styles.photoModalImage}
                resizeMode="contain"
              />
            </View>

            {/* Details */}
            <View style={styles.photoModalDetails}>
              <Text style={[styles.photoModalDate, { color: theme.colors.text }]}>
                {formatDate(selectedPhoto.date)}
              </Text>
              
              {selectedPhoto.notes && (
                <Text style={[styles.photoModalNotes, { color: theme.colors.textLight }]}>
                  {selectedPhoto.notes}
                </Text>
              )}

              {showMeasurements && selectedPhoto.measurements && (
                <View style={styles.measurementsContainer}>
                  <Text style={[styles.measurementsTitle, { color: theme.colors.text }]}>
                    Measurements
                  </Text>
                  {Object.entries(selectedPhoto.measurements).map(([key, value]) => (
                    <Text key={key} style={[styles.measurementItem, { color: theme.colors.textLight }]}>
                      {key.charAt(0).toUpperCase() + key.slice(1)}: {value}"
                    </Text>
                  ))}
                </View>
              )}
            </View>

            {/* Actions */}
            <View style={styles.photoModalActions}>
              <TouchableOpacity
                style={[styles.modalActionButton, { backgroundColor: theme.colors.surface }]}
                onPress={() => handleSaveToDevice(selectedPhoto)}
              >
                <Ionicons name="download" size={20} color={theme.colors.text} />
                <Text style={[styles.modalActionText, { color: theme.colors.text }]}>
                  Save
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalActionButton, { backgroundColor: theme.colors.danger }]}
                onPress={() => {
                  setShowPhotoModal(false);
                  handleDeletePhoto(selectedPhoto.id);
                }}
              >
                <Ionicons name="trash" size={20} color="white" />
                <Text style={[styles.modalActionText, { color: 'white' }]}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Progress Photos
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textLight }]}>
          {photos.length} of {maxPhotos} photos
        </Text>
      </View>

      {/* Photo Grid */}
      <FlatList
        data={[...photos, 'add-button']} // Add button as last item
        numColumns={3}
        keyExtractor={(item, index) => 
          typeof item === 'string' ? item : item.id
        }
        renderItem={({ item }) => {
          if (typeof item === 'string') {
            return renderAddPhotoButton();
          }
          return renderPhoto({ item });
        }}
        contentContainerStyle={styles.photoGrid}
        columnWrapperStyle={styles.photoRow}
        showsVerticalScrollIndicator={false}
      />

      {/* Empty State */}
      {photos.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="camera-outline" size={48} color={theme.colors.textLight} />
          <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
            No Progress Photos Yet
          </Text>
          <Text style={[styles.emptyStateSubtitle, { color: theme.colors.textLight }]}>
            Start documenting your fitness journey with progress photos
          </Text>
        </View>
      )}

      {/* Image Picker Modal */}
      <ImagePickerModal
        visible={showImagePicker}
        onClose={() => setShowImagePicker(false)}
        onImageSelected={handleAddPhoto}
        title="Progress Photo"
        subtitle="Take or select a photo to track your progress"
        options={{
          allowsEditing: true,
          aspect: [3, 4], // Portrait aspect ratio for progress photos
          quality: 0.8,
        }}
      />

      {/* Photo Detail Modal */}
      {renderPhotoModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
  },
  photoGrid: {
    paddingBottom: 16,
  },
  photoRow: {
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  photoItem: {
    width: photoSize,
    height: photoSize,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
  },
  photoDate: {
    color: 'white',
    fontSize: 10,
    fontWeight: '500',
  },
  deleteButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhotoButton: {
    width: photoSize,
    height: photoSize,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  addPhotoText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  photoModalContent: {
    width: screenWidth - 32,
    maxHeight: screenHeight - 100,
    borderRadius: 16,
    overflow: 'hidden',
  },
  photoModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  photoModalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeModalButton: {
    padding: 4,
  },
  photoModalImageContainer: {
    height: 300,
    backgroundColor: '#000',
  },
  photoModalImage: {
    width: '100%',
    height: '100%',
  },
  photoModalDetails: {
    padding: 16,
  },
  photoModalDate: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  photoModalNotes: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  measurementsContainer: {
    marginTop: 8,
  },
  measurementsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  measurementItem: {
    fontSize: 14,
    marginBottom: 4,
  },
  photoModalActions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  modalActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  modalActionText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default ProgressPhotoGallery;