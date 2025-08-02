import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { User } from '../../types';
import ProfileImg from './ProfileImg';
import LogHistoryChart from './LogHistoryChart';
import FollowsModal from './FollowsModal';

interface NameTileProps {
  user: User;
  isOwnProfile?: boolean;
  navigation?: any;
}

const NameTile: React.FC<NameTileProps> = ({ user, isOwnProfile = false, navigation }) => {
  const { theme } = useTheme();
  const { user: currentUser } = useAuth();
  const [showFollowsModal, setShowFollowsModal] = useState(false);
  const [followsType, setFollowsType] = useState<'followers' | 'following'>('followers');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(user.followers?.length || 0);
  const [followingCount, setFollowingCount] = useState(user.following?.length || 0);

  // Calculate workout count from workoutLog
  const workoutCount = user.workoutLog ? 
    Object.values(user.workoutLog).filter(workout => workout.completed).length : 0;

  useEffect(() => {
    if (currentUser && user.followers) {
      setIsFollowing(user.followers.includes(currentUser.id));
    }
  }, [currentUser, user.followers]);

  const handleFollowersPress = () => {
    setFollowsType('followers');
    setShowFollowsModal(true);
  };

  const handleFollowingPress = () => {
    setFollowsType('following');
    setShowFollowsModal(true);
  };

  const handleSettingsPress = () => {
    if (navigation) {
      navigation.navigate('Settings');
    }
  };

  const handleFollowToggle = async () => {
    // TODO: Implement follow/unfollow API call
    const newFollowState = !isFollowing;
    setIsFollowing(newFollowState);
    setFollowersCount(prev => newFollowState ? prev + 1 : prev - 1);
  };

  return (
    <View style={styles.containerWrapper}>
      {/* Profile Image - Positioned to overlap */}
      <View style={styles.profileImageContainer}>
        <ProfileImg 
          user={user} 
          isOwnProfile={isOwnProfile}
          size={100}
        />
      </View>
      
      <LinearGradient
        colors={theme.colors.profileGradient}
        style={[styles.container, { 
          borderColor: theme.colors.border,
          shadowColor: theme.colors.boxShadow 
        }]}
      >
        {/* Header with Settings/Follow Button */}
        <View style={styles.header}>
          <View style={styles.spacer} />
          {isOwnProfile ? (
            <TouchableOpacity
              onPress={handleSettingsPress}
              style={[styles.actionButton, { backgroundColor: theme.colors.buttonLight }]}
            >
              <Ionicons name="settings" size={18} color={theme.colors.textLight} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={handleFollowToggle}
              style={[
                styles.followButton,
                { 
                  backgroundColor: isFollowing ? theme.colors.buttonLight : theme.colors.accent,
                  borderColor: theme.colors.accent,
                }
              ]}
            >
              <Text style={[
                styles.followButtonText,
                { 
                  color: isFollowing ? theme.colors.text : theme.colors.accentText,
                  fontSize: theme.fontSize.sm,
                  fontWeight: theme.fontWeight.normal,
                }
              ]}>
                {isFollowing ? 'Unfollow' : 'Follow'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Profile Content */}
        <View style={styles.content}>
          {/* Username - Centered under the overlapping profile image */}
          <View style={styles.profileSection}>
            <Text style={[
              styles.username,
              { 
                color: theme.colors.text,
                fontSize: theme.fontSize.huge, // 2.1rem equivalent  
                fontWeight: theme.fontWeight.normal, // 400 equivalent
                letterSpacing: theme.letterSpacing.wide,
              }
            ]}>
              {user.username}
            </Text>
          </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <TouchableOpacity 
            style={styles.statBox}
            onPress={handleFollowersPress}
          >
            <Text style={[
              styles.statNumber,
              { 
                color: theme.colors.text,
                fontSize: theme.fontSize.xxl, // 1.4rem equivalent
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              {followersCount}
            </Text>
            <Text style={[
              styles.statLabel,
              { 
                color: theme.colors.textLight,
                fontSize: theme.fontSize.xs, // 0.6rem equivalent
                fontWeight: theme.fontWeight.normal,
                letterSpacing: theme.letterSpacing.wider,
              }
            ]}>
              FOLLOWERS
            </Text>
          </TouchableOpacity>

          <View style={styles.statBox}>
            <Text style={[
              styles.statNumber,
              { 
                color: theme.colors.text,
                fontSize: theme.fontSize.xxl,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              {workoutCount}
            </Text>
            <Text style={[
              styles.statLabel,
              { 
                color: theme.colors.textLight,
                fontSize: theme.fontSize.xs,
                fontWeight: theme.fontWeight.normal,
                letterSpacing: theme.letterSpacing.wider,
              }
            ]}>
              WORKOUTS
            </Text>
          </View>

          <TouchableOpacity 
            style={styles.statBox}
            onPress={handleFollowingPress}
          >
            <Text style={[
              styles.statNumber,
              { 
                color: theme.colors.text,
                fontSize: theme.fontSize.xxl,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              {followingCount}
            </Text>
            <Text style={[
              styles.statLabel,
              { 
                color: theme.colors.textLight,
                fontSize: theme.fontSize.xs,
                fontWeight: theme.fontWeight.normal,
                letterSpacing: theme.letterSpacing.wider,
              }
            ]}>
              FOLLOWING
            </Text>
          </TouchableOpacity>
        </View>

        {/* Activity Chart */}
        <View style={styles.chartContainer}>
          <LogHistoryChart 
            workoutLog={user.workoutLog}
            accountCreated={user.accountCreated}
          />
        </View>
      </View>

      {/* Follows Modal */}
      <FollowsModal
        visible={showFollowsModal}
        onClose={() => setShowFollowsModal(false)}
        type={followsType}
        followers={user.followers || []}
        following={user.following || []}
      />
    </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  containerWrapper: {
    position: 'relative',
    paddingTop: 50, // Space for overlapping profile image
  },
  profileImageContainer: {
    position: 'absolute',
    top: 0,
    left: '50%',
    marginLeft: -50, // Half of profile image size to center
    zIndex: 10,
    elevation: 10,
  },
  container: {
    borderRadius: 10,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 0, // Remove gap for connected background
    paddingTop: 50, // Account for overlapping profile image
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    height: 44,
  },
  spacer: {
    flex: 1,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  followButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 5,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  followButtonText: {
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: -10, // Pull username closer to profile image
  },
  username: {
    textAlign: 'center',
    textTransform: 'lowercase', // Web shows lowercase usernames
    marginTop: 8, // Reduced spacing to account for overlap
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  statBox: {
    alignItems: 'center',
    minWidth: 80,
  },
  statNumber: {
    textAlign: 'center',
    marginBottom: 4,
  },
  statLabel: {
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  chartContainer: {
    marginTop: 8,
  },
});

export default NameTile;