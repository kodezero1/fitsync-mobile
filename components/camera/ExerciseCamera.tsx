import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Camera, CameraType, FlashMode, CameraView } from 'expo-camera';
import { Video, ResizeMode } from 'expo-av';
import * as MediaLibrary from 'expo-media-library';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { Modal } from '../index';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface ExerciseCameraProps {
  visible: boolean;
  onClose: () => void;
  mode: 'photo' | 'video';
  onMediaCapture: (uri: string, type: 'photo' | 'video') => void;
  exerciseName?: string;
  maxDuration?: number; // in seconds for video
}

const ExerciseCamera: React.FC<ExerciseCameraProps> = ({
  visible,
  onClose,
  mode,
  onMediaCapture,
  exerciseName,
  maxDuration = 30,
}) => {
  const { theme } = useTheme();
  const cameraRef = useRef<CameraView>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<'photo' | 'video'>('photo');

  const recordingInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (visible) {
      (async () => {
        const cameraPermission = await Camera.requestCameraPermissionsAsync();
        const mediaLibraryPermission = await MediaLibrary.requestPermissionsAsync();
        
        setHasPermission(
          cameraPermission.status === 'granted' && 
          mediaLibraryPermission.status === 'granted'
        );
      })();
    }
  }, [visible]);

  useEffect(() => {
    return () => {
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
      }
    };
  }, []);

  const startRecordingTimer = () => {
    setRecordingDuration(0);
    recordingInterval.current = setInterval(() => {
      setRecordingDuration(prev => {
        const newDuration = prev + 1;
        if (newDuration >= maxDuration) {
          stopVideoRecording();
          return maxDuration;
        }
        return newDuration;
      });
    }, 1000);
  };

  const stopRecordingTimer = () => {
    if (recordingInterval.current) {
      clearInterval(recordingInterval.current);
      recordingInterval.current = null;
    }
    setRecordingDuration(0);
  };

  const takePicture = async () => {
    if (!cameraRef.current) return;

    try {
      setIsProcessing(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
        skipProcessing: false,
      });

      if (photo?.uri) {
        setPreviewUri(photo.uri);
        setPreviewType('photo');
      }
    } catch (error) {
      console.error('Error taking picture:', error);
      Alert.alert('Error', 'Failed to take picture. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const startVideoRecording = async () => {
    if (!cameraRef.current || isRecording) return;

    try {
      setIsRecording(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      startRecordingTimer();

      const video = await cameraRef.current.recordAsync({
        quality: '720p',
        maxDuration: maxDuration,
        mute: false,
      });

      if (video?.uri) {
        setPreviewUri(video.uri);
        setPreviewType('video');
      }
    } catch (error) {
      console.error('Error recording video:', error);
      Alert.alert('Error', 'Failed to record video. Please try again.');
      setIsRecording(false);
      stopRecordingTimer();
    }
  };

  const stopVideoRecording = async () => {
    if (!cameraRef.current || !isRecording) return;

    try {
      await cameraRef.current.stopRecording();
      setIsRecording(false);
      stopRecordingTimer();
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.error('Error stopping video recording:', error);
      setIsRecording(false);
      stopRecordingTimer();
    }
  };

  const handleCapture = () => {
    if (mode === 'photo') {
      takePicture();
    } else {
      if (isRecording) {
        stopVideoRecording();
      } else {
        startVideoRecording();
      }
    }
  };

  const handleSaveMedia = async () => {
    if (!previewUri) return;

    try {
      setIsProcessing(true);
      
      // Save to device's media library
      const asset = await MediaLibrary.saveToLibraryAsync(previewUri);
      
      // Call the callback with the URI
      onMediaCapture(previewUri, previewType);
      
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClose();
    } catch (error) {
      console.error('Error saving media:', error);
      Alert.alert('Error', 'Failed to save media. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetake = () => {
    setPreviewUri(null);
    setPreviewType(mode);
  };

  const toggleCameraType = () => {
    setCameraType(current => current === 'back' ? 'front' : 'back');
    Haptics.selectionAsync();
  };

  const toggleFlashMode = () => {
    setFlashMode(current => {
      const modes: FlashMode[] = ['off', 'on', 'auto'];
      const currentIndex = modes.indexOf(current);
      const nextIndex = (currentIndex + 1) % modes.length;
      return modes[nextIndex];
    });
    Haptics.selectionAsync();
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderPreview = () => (
    <View style={[styles.previewContainer, { backgroundColor: theme.colors.background }]}>
      {previewType === 'photo' ? (
        <Image
          source={{ uri: previewUri! }}
          style={styles.previewMedia}
          resizeMode="contain"
        />
      ) : (
        <Video
          source={{ uri: previewUri! }}
          style={styles.previewMedia}
          useNativeControls
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay={false}
        />
      )}
      
      <View style={[styles.previewActions, { backgroundColor: theme.colors.card }]}>
        <TouchableOpacity
          style={[styles.previewButton, { backgroundColor: theme.colors.surface }]}
          onPress={handleRetake}
        >
          <Ionicons name="refresh" size={24} color={theme.colors.text} />
          <Text style={[styles.previewButtonText, { color: theme.colors.text }]}>
            Retake
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.previewButton, { backgroundColor: theme.colors.accent }]}
          onPress={handleSaveMedia}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator size="small" color={theme.colors.accentText} />
          ) : (
            <>
              <Ionicons name="checkmark" size={24} color={theme.colors.accentText} />
              <Text style={[styles.previewButtonText, { color: theme.colors.accentText }]}>
                Save
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCamera = () => (
    <View style={styles.cameraContainer}>
      <CameraView 
        ref={cameraRef}
        style={styles.camera}
        facing={cameraType}
        flash={flashMode}
      />
      
      {/* Header */}
      <View style={[styles.header, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
        <TouchableOpacity onPress={onClose} style={styles.headerButton}>
          <Ionicons name="close" size={28} color="white" />
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {exerciseName || (mode === 'photo' ? 'Progress Photo' : 'Exercise Video')}
          </Text>
          {mode === 'video' && isRecording && (
            <Text style={styles.recordingTime}>
              {formatDuration(recordingDuration)} / {formatDuration(maxDuration)}
            </Text>
          )}
        </View>
        
        <TouchableOpacity onPress={toggleFlashMode} style={styles.headerButton}>
          <Ionicons 
            name={flashMode === 'off' ? 'flash-off' : flashMode === 'on' ? 'flash' : 'flash-outline'} 
            size={24} 
            color="white" 
          />
        </TouchableOpacity>
      </View>

      {/* Controls */}
      <View style={[styles.controls, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
        <TouchableOpacity onPress={toggleCameraType} style={styles.controlButton}>
          <Ionicons name="camera-reverse" size={32} color="white" />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.captureButton,
            mode === 'video' && isRecording && styles.captureButtonRecording,
            isProcessing && styles.captureButtonDisabled,
          ]}
          onPress={handleCapture}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator size="large" color="white" />
          ) : (
            <View style={[
              styles.captureButtonInner,
              mode === 'video' && isRecording && styles.captureButtonInnerRecording,
            ]} />
          )}
        </TouchableOpacity>
        
        <View style={styles.controlButton}>
          <Text style={styles.modeText}>
            {mode === 'photo' ? 'PHOTO' : 'VIDEO'}
          </Text>
        </View>
      </View>
    </View>
  );

  if (hasPermission === null) {
    return (
      <Modal visible={visible} onClose={onClose} title="Camera">
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            Requesting camera permissions...
          </Text>
        </View>
      </Modal>
    );
  }

  if (hasPermission === false) {
    return (
      <Modal visible={visible} onClose={onClose} title="Camera Permission Required">
        <View style={styles.centerContainer}>
          <Ionicons name="camera-off" size={64} color={theme.colors.textLight} />
          <Text style={[styles.permissionText, { color: theme.colors.text }]}>
            Camera access is required to take photos and videos for your workouts.
          </Text>
          <TouchableOpacity
            style={[styles.permissionButton, { backgroundColor: theme.colors.accent }]}
            onPress={() => Camera.requestCameraPermissionsAsync()}
          >
            <Text style={[styles.permissionButtonText, { color: theme.colors.accentText }]}>
              Grant Permission
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} onClose={onClose} size="fullscreen" hideHeader>
      {previewUri ? renderPreview() : renderCamera()}
    </Modal>
  );
};

const styles = StyleSheet.create({
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    zIndex: 1,
  },
  headerButton: {
    padding: 8,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  recordingTime: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    paddingVertical: 40,
    paddingBottom: 60,
  },
  controlButton: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  captureButtonRecording: {
    backgroundColor: '#FF3B30',
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
  },
  captureButtonInnerRecording: {
    width: 30,
    height: 30,
    borderRadius: 4,
    backgroundColor: 'white',
  },
  previewContainer: {
    flex: 1,
  },
  previewMedia: {
    flex: 1,
    width: '100%',
  },
  previewActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 16,
  },
  previewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  previewButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 20,
    lineHeight: 24,
  },
  permissionButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ExerciseCamera;