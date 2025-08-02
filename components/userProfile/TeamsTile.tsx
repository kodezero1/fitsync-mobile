import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { User } from '../../types';

interface TeamsTileProps {
  user: User;
  isOwnProfile?: boolean;
  navigation?: any;
}

interface TeamItem {
  _id: string;
  name: string;
  memberCount: number;
  role: 'leader' | 'trainer' | 'member';
  isPublic: boolean;
}

const TeamsTile: React.FC<TeamsTileProps> = ({
  user,
  isOwnProfile = false,
  navigation,
}) => {
  const { theme } = useTheme();

  // Mock team data - in real app, this would come from API
  const teams: TeamItem[] = user.teamsJoined?.map((teamId, index) => ({
    _id: teamId,
    name: `Team ${index + 1}`,
    memberCount: Math.floor(Math.random() * 20) + 3, // 3-22 members
    role: index === 0 ? 'leader' : index === 1 ? 'trainer' : 'member',
    isPublic: Math.random() > 0.3,
  })) || [];

  const handleAddTeam = () => {
    // TODO: Navigate to team builder or search
    console.log('Add team');
  };

  const handleTeamPress = (team: TeamItem) => {
    // TODO: Navigate to team detail
    console.log('Open team:', team.name);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'leader':
        return 'crown';
      case 'trainer':
        return 'medal';
      case 'member':
      default:
        return 'person';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'leader':
        return '#FFD700'; // Gold
      case 'trainer':
        return '#C0C0C0'; // Silver
      case 'member':
      default:
        return theme.colors.textLight;
    }
  };

  const renderTeamItem = ({ item }: { item: TeamItem }) => (
    <TouchableOpacity
      onPress={() => handleTeamPress(item)}
      style={[styles.teamItem, { borderBottomColor: theme.colors.border }]}
    >
      <View style={styles.teamInfo}>
        <View style={styles.teamHeader}>
          <Text style={[
            styles.teamName,
            {
              color: theme.colors.text,
              fontSize: theme.fontSize.md,
              fontWeight: theme.fontWeight.normal,
            }
          ]}>
            {item.name}
          </Text>
          
          <View style={styles.roleContainer}>
            <Ionicons 
              name={getRoleIcon(item.role)} 
              size={14} 
              color={getRoleColor(item.role)} 
            />
            <Text style={[
              styles.roleText,
              {
                color: theme.colors.textLight,
                fontSize: theme.fontSize.xs,
                fontWeight: theme.fontWeight.normal,
                marginLeft: 4,
              }
            ]}>
              {item.role.charAt(0).toUpperCase() + item.role.slice(1)}
            </Text>
          </View>
        </View>
        
        <Text style={[
          styles.teamDetails,
          {
            color: theme.colors.textLight,
            fontSize: theme.fontSize.sm,
            fontWeight: theme.fontWeight.light,
          }
        ]}>
          {item.memberCount} members • {item.isPublic ? 'Public' : 'Private'}
        </Text>
      </View>
      
      <Ionicons 
        name="chevron-forward" 
        size={16} 
        color={theme.colors.textLight} 
      />
    </TouchableOpacity>
  );

  // Don't render if no teams and not own profile
  if (teams.length === 0 && !isOwnProfile) {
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
          Teams
        </Text>
        
        {isOwnProfile && (
          <TouchableOpacity
            onPress={handleAddTeam}
            style={[styles.addButton, { backgroundColor: theme.colors.accent }]}
          >
            <Ionicons name="add" size={16} color={theme.colors.accentText} />
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      <View style={[styles.content, { backgroundColor: theme.colors.darkBg }]}>
        {teams.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={[
              styles.emptyText,
              {
                color: theme.colors.textLight,
                fontSize: theme.fontSize.md,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              No teams joined
            </Text>
          </View>
        ) : (
          <FlatList
            data={teams}
            renderItem={renderTeamItem}
            keyExtractor={(item) => item._id}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false} // Let parent handle scrolling
            style={styles.list}
          />
        )}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 0, // Connected component
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopWidth: 0, // Connect to component above
    borderBottomWidth: 1, // Last component gets bottom border
    borderBottomLeftRadius: 10, // Bottom corners rounded
    borderBottomRightRadius: 10,
    shadowOffset: { width: 0, height: 1 }, // Only bottom component has shadow
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 8, // Final spacing after connected group
    overflow: 'hidden',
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
  addButton: {
    width: 24,
    height: 24,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  content: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    minHeight: 60,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyText: {
    letterSpacing: 0.5,
  },
  list: {
    maxHeight: 200, // Limit height to prevent excessive scrolling
  },
  teamItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  teamInfo: {
    flex: 1,
  },
  teamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  teamName: {
    letterSpacing: 0.5,
    flex: 1,
  },
  roleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleText: {
    letterSpacing: 0.5,
    textTransform: 'capitalize',
  },
  teamDetails: {
    letterSpacing: 0.5,
  },
});

export default TeamsTile;