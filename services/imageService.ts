import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { Alert, Platform } from 'react-native';

export interface ImagePickerOptions {
  allowsEditing?: boolean;
  aspect?: [number, number];
  quality?: number;
  allowsMultipleSelection?: boolean;
  mediaTypes?: ImagePicker.MediaTypeOptions;
}

export interface ImageResult {
  uri: string;
  width: number;
  height: number;
  type: 'image' | 'video';
  fileSize?: number;
  fileName?: string;
}

class ImageService {
  // Request permissions
  static async requestCameraPermission(): Promise<boolean> {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'Please allow camera access to take photos for your workouts and profile.',
          [{ text: 'OK' }]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  }

  static async requestMediaLibraryPermission(): Promise<boolean> {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Photo Library Permission Required',
          'Please allow photo library access to select photos for your workouts and profile.',
          [{ text: 'OK' }]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error requesting media library permission:', error);
      return false;
    }
  }

  // Image picker from camera
  static async pickImageFromCamera(options: ImagePickerOptions = {}): Promise<ImageResult | null> {
    try {
      const hasPermission = await this.requestCameraPermission();
      if (!hasPermission) return null;

      const defaultOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: options.mediaTypes || ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options.allowsEditing ?? true,
        aspect: options.aspect || [4, 3],
        quality: options.quality ?? 0.8,
      };

      const result = await ImagePicker.launchCameraAsync(defaultOptions);

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return null;
      }

      const asset = result.assets[0];
      return {
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        type: asset.type || 'image',
        fileSize: asset.fileSize,
        fileName: asset.fileName,
      };
    } catch (error) {
      console.error('Error picking image from camera:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
      return null;
    }
  }

  // Image picker from library
  static async pickImageFromLibrary(options: ImagePickerOptions = {}): Promise<ImageResult | null> {
    try {
      const hasPermission = await this.requestMediaLibraryPermission();
      if (!hasPermission) return null;

      const defaultOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: options.mediaTypes || ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options.allowsEditing ?? true,
        aspect: options.aspect || [4, 3],
        quality: options.quality ?? 0.8,
        allowsMultipleSelection: options.allowsMultipleSelection ?? false,
      };

      const result = await ImagePicker.launchImageLibraryAsync(defaultOptions);

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return null;
      }

      const asset = result.assets[0];
      return {
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        type: asset.type || 'image',
        fileSize: asset.fileSize,
        fileName: asset.fileName,
      };
    } catch (error) {
      console.error('Error picking image from library:', error);
      Alert.alert('Error', 'Failed to select photo. Please try again.');
      return null;
    }
  }

  // Show action sheet to choose between camera and library
  static async showImagePickerActionSheet(options: ImagePickerOptions = {}): Promise<ImageResult | null> {
    return new Promise((resolve) => {
      Alert.alert(
        'Select Image',
        'Choose how you want to add a photo',
        [
          {
            text: 'Camera',
            onPress: async () => {
              const result = await this.pickImageFromCamera(options);
              resolve(result);
            },
          },
          {
            text: 'Photo Library',
            onPress: async () => {
              const result = await this.pickImageFromLibrary(options);
              resolve(result);
            },
          },
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => resolve(null),
          },
        ]
      );
    });
  }

  // Multiple image selection
  static async pickMultipleImages(options: ImagePickerOptions = {}): Promise<ImageResult[]> {
    try {
      const hasPermission = await this.requestMediaLibraryPermission();
      if (!hasPermission) return [];

      const defaultOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: options.mediaTypes || ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false, // Multiple selection doesn't support editing
        quality: options.quality ?? 0.8,
        allowsMultipleSelection: true,
      };

      const result = await ImagePicker.launchImageLibraryAsync(defaultOptions);

      if (result.canceled || !result.assets) {
        return [];
      }

      return result.assets.map(asset => ({
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        type: asset.type || 'image',
        fileSize: asset.fileSize,
        fileName: asset.fileName,
      }));
    } catch (error) {
      console.error('Error picking multiple images:', error);
      Alert.alert('Error', 'Failed to select photos. Please try again.');
      return [];
    }
  }

  // Save image to device
  static async saveImageToDevice(uri: string, albumName: string = 'FitSync'): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Permission Required',
            'Please allow access to save photos to your device.',
            [{ text: 'OK' }]
          );
          return false;
        }
      }

      // Create asset from uri
      const asset = await MediaLibrary.createAssetAsync(uri);
      
      // Try to find or create the album
      let album = await MediaLibrary.getAlbumAsync(albumName);
      if (!album) {
        album = await MediaLibrary.createAlbumAsync(albumName, asset, false);
      } else {
        await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
      }

      Alert.alert('Success', 'Photo saved to your photo library!');
      return true;
    } catch (error) {
      console.error('Error saving image to device:', error);
      Alert.alert('Error', 'Failed to save photo. Please try again.');
      return false;
    }
  }

  // Resize image (for optimization)
  static async resizeImage(
    uri: string, 
    options: { width?: number; height?: number; quality?: number } = {}
  ): Promise<string | null> {
    try {
      // This would typically use a library like expo-image-manipulator
      // For now, we'll return the original URI
      // In a full implementation, you'd use:
      // import * as ImageManipulator from 'expo-image-manipulator';
      
      const { width = 800, height = 600, quality = 0.8 } = options;
      
      // const result = await ImageManipulator.manipulateAsync(
      //   uri,
      //   [{ resize: { width, height } }],
      //   { compress: quality, format: ImageManipulator.SaveFormat.JPEG }
      // );
      
      // return result.uri;
      
      console.log('Image resizing not implemented yet. Returning original URI.');
      return uri;
    } catch (error) {
      console.error('Error resizing image:', error);
      return null;
    }
  }

  // Generate thumbnail
  static async generateThumbnail(uri: string, size: number = 150): Promise<string | null> {
    try {
      // This would typically generate a smaller version of the image
      // For now, we'll return the original URI
      console.log('Thumbnail generation not implemented yet. Returning original URI.');
      return uri;
    } catch (error) {
      console.error('Error generating thumbnail:', error);
      return null;
    }
  }

  // Validate image file
  static validateImage(result: ImageResult, maxSizeMB: number = 10): boolean {
    if (!result.fileSize) return true;
    
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (result.fileSize > maxSizeBytes) {
      Alert.alert(
        'File Too Large',
        `Please select an image smaller than ${maxSizeMB}MB.`
      );
      return false;
    }
    
    return true;
  }

  // Get supported formats
  static getSupportedImageFormats(): string[] {
    return ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  }

  // Check if device has camera
  static async hasCameraAsync(): Promise<boolean> {
    try {
      return await ImagePicker.getCameraPermissionsAsync().then(
        ({ canAskAgain, granted }) => granted || canAskAgain
      );
    } catch (error) {
      console.error('Error checking camera availability:', error);
      return false;
    }
  }
}

export default ImageService;