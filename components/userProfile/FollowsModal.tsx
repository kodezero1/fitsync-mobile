import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { User } from '../../types';
import ProfileImg from './ProfileImg';

interface FollowsModalProps {
  visible: boolean;
  onClose: () => void;
  type: 'followers' | 'following';
  followers: string[];
  following: string[];
}

interface UserItem {
  _id: string;
  username: string;
  profileImgUrl?: string;
  isFollowing?: boolean;
}

const FollowsModal: React.FC<FollowsModalProps> = ({
  visible,
  onClose,
  type,
  followers,
  following,
}) => {
  const { theme } = useTheme();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadUsers();
    }
  }, [visible, type, followers, following]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      // TODO: Fetch user details for the IDs
      const userIds = type === 'followers' ? followers : following;
      
      // Mock data for now
      const mockUsers = userIds.map((id, index) => ({
        _id: id,
        username: `user_${index + 1}`,
        profileImgUrl: undefined,
        isFollowing: type === 'followers' ? Math.random() > 0.5 : true,
      }));
      
      setUsers(mockUsers);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async (userId: string) => {
    try {
      // TODO: API call to follow/unfollow
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user._id === userId
            ? { ...user, isFollowing: !user.isFollowing }
            : user
        )
      );
    } catch (error) {
      console.error('Error toggling follow:', error);
    }
  };

  const renderUserItem = ({ item }: { item: UserItem }) => (
    <View style={[styles.userItem, { borderBottomColor: theme.colors.border }]}>
      <View style={styles.userInfo}>
        <ProfileImg 
          user={item as User} 
          size={40} 
          isOwnProfile={false}
        />
        <TouchableOpacity style={styles.usernameContainer}>
          <Text style={[
            styles.username,
            {
              color: theme.colors.text,
              fontSize: theme.fontSize.md,
              fontWeight: theme.fontWeight.normal,
            }
          ]}>
            {item.username}
          </Text>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity
        onPress={() => handleFollowToggle(item._id)}
        style={[
          styles.followButton,
          {
            backgroundColor: item.isFollowing ? theme.colors.buttonLight : theme.colors.accent,
            borderColor: theme.colors.accent,
          }
        ]}
      >
        <Text style={[
          styles.followButtonText,
          {
            color: item.isFollowing ? theme.colors.text : theme.colors.accentText,
            fontSize: theme.fontSize.sm,
            fontWeight: theme.fontWeight.normal,
          }
        ]}>
          {item.isFollowing ? 'Unfollow' : 'Follow'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <LinearGradient
          colors={theme.colors.profileGradient}
          style={[styles.modalContent, { 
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
                fontSize: theme.fontSize.xl,
                fontWeight: theme.fontWeight.medium,
                letterSpacing: theme.letterSpacing.wide,
              }
            ]}>
              {type === 'followers' ? 'Followers' : 'Following'}
            </Text>
            
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeButton, { backgroundColor: theme.colors.buttonLight }]}
            >
              <Ionicons name="close" size={20} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View style={styles.content}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.accent} />
              </View>
            ) : users.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={[
                  styles.emptyText,
                  {
                    color: theme.colors.textLight,
                    fontSize: theme.fontSize.md,
                    fontWeight: theme.fontWeight.normal,
                  }
                ]}>
                  No {type} yet
                </Text>
              </View>
            ) : (
              <FlatList
                data={users}
                renderItem={renderUserItem}
                keyExtractor={(item) => item._id}
                showsVerticalScrollIndicator={false}
                style={styles.list}
              />
            )}
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    borderRadius: 10,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    letterSpacing: 0.5,
  },
  closeButton: {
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
  content: {
    flex: 1,
    minHeight: 200,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    letterSpacing: 0.5,
  },
  list: {
    flex: 1,
  },
  userItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  usernameContainer: {
    marginLeft: 12,
    flex: 1,
  },
  username: {
    letterSpacing: 0.5,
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
    letterSpacing: 0.5,
  },
});

export default FollowsModal;