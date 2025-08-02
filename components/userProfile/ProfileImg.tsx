import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { User } from '../../types';

interface ProfileImgProps {
  user: User;
  isOwnProfile?: boolean;
  size?: number;
}

const ProfileImg: React.FC<ProfileImgProps> = ({ 
  user, 
  isOwnProfile = false, 
  size = 100 
}) => {
  const { theme } = useTheme();
  const [imageError, setImageError] = useState(false);

  const handleImagePress = () => {
    if (isOwnProfile) {
      // TODO: Open ProfileImgModal
      console.log('Open profile image modal');
    }
  };

  const getImageSource = () => {
    if (user.profileImgUrl && !imageError) {
      return { uri: user.profileImgUrl };
    }
    // Default fallback - using first letter of username
    return null;
  };

  const getInitials = () => {
    return user.username?.charAt(0).toUpperCase() || 'U';
  };

  const imageSource = getImageSource();

  return (
    <TouchableOpacity
      onPress={handleImagePress}
      disabled={!isOwnProfile}
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: theme.colors.accent,
        }
      ]}
    >
      {imageSource ? (
        <Image
          source={imageSource}
          style={[
            styles.image,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            }
          ]}
          onError={() => setImageError(true)}
        />
      ) : (
        <View style={[
          styles.defaultContainer,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: theme.colors.accent,
          }
        ]}>
          <Text style={[
            styles.initials,
            {
              color: theme.colors.accentText,
              fontSize: size * 0.4, // 40% of container size
              fontWeight: theme.fontWeight.bold,
            }
          ]}>
            {getInitials()}
          </Text>
        </View>
      )}

      {/* Add Icon for Own Profile */}
      {isOwnProfile && (
        <View style={[
          styles.addIcon,
          {
            backgroundColor: theme.colors.accent,
            borderColor: theme.colors.body,
            right: size * 0.05,
            bottom: size * 0.05,
          }
        ]}>
          <Ionicons 
            name="add" 
            size={size * 0.15} 
            color={theme.colors.accentText} 
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    resizeMode: 'cover',
  },
  defaultContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  addIcon: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
});

export default ProfileImg;