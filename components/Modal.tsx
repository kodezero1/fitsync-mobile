import React from 'react';
import {
  Modal as RNModal,
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';

interface Props {
  children: React.ReactNode;
  removeModal: () => void;
  isOpen: boolean;
  transparent?: boolean;
  animationType?: 'none' | 'slide' | 'fade';
}

const { height: screenHeight } = Dimensions.get('window');

const Modal: React.FC<Props> = ({ 
  children, 
  removeModal, 
  isOpen, 
  transparent = true,
  animationType = 'fade'
}) => {
  const handleOverlayPress = () => {
    removeModal();
  };

  return (
    <RNModal
      visible={isOpen}
      transparent={transparent}
      animationType={animationType}
      onRequestClose={removeModal}
    >
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1}
        onPress={handleOverlayPress}
      >
        <View style={styles.container}>
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            {children}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    maxHeight: screenHeight * 0.9,
  },
});

export default Modal;