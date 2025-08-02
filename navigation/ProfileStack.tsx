import React, { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, TouchableOpacity, Alert, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

// Profile Components
import NameTile from '../components/userProfile/NameTile';
import Bio from '../components/userProfile/Bio';
import WorkoutTileList from '../components/userProfile/WorkoutTileList';
import TeamsTile from '../components/userProfile/TeamsTile';
import TopTile from '../components/settingsPage/TopTile';
import WeightTile from '../components/settingsPage/WeightTile';
import FollowsModal from '../components/userProfile/FollowsModal';
import SafeAreaWrapper from '../components/SafeAreaWrapper';
import AppHeader from '../components/AppHeader';

const ProfileHomeScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [followsModalVisible, setFollowsModalVisible] = useState(false);
  const [followsModalType, setFollowsModalType] = useState<'followers' | 'following'>('followers');

  const handleShowFollowers = () => {
    setFollowsModalType('followers');
    setFollowsModalVisible(true);
  };

  const handleShowFollowing = () => {
    setFollowsModalType('following');
    setFollowsModalVisible(true);
  };

  const handleBioUpdate = (newBio: string) => {
    // TODO: Update user bio via API
    console.log('Updated bio:', newBio);
  };

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.text }}>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaWrapper>
      <AppHeader showNotifications={true} />
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <NameTile 
          user={user}
          isOwnProfile={true}
          navigation={navigation}
          onShowFollowers={handleShowFollowers}
          onShowFollowing={handleShowFollowing}
        />
        
        <Bio 
          user={user}
          isOwnProfile={true}
          onBioUpdate={handleBioUpdate}
        />
        
        <WorkoutTileList 
          user={user}
          isOwnProfile={true}
          navigation={navigation}
        />
        
        <TeamsTile 
          user={user}
          isOwnProfile={true}
          navigation={navigation}
        />
      </ScrollView>
      
      <FollowsModal
        visible={followsModalVisible}
        onClose={() => setFollowsModalVisible(false)}
        type={followsModalType}
        followers={user.followers || []}
        following={user.following || []}
      />
    </SafeAreaWrapper>
  );
};

const SettingsScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: logout 
        }
      ]
    );
  };

  const handleWeightUpdate = (weight: number) => {
    // TODO: Update weight via API
    console.log('Updated weight:', weight);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { backgroundColor: theme.colors.buttonLight }]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </TouchableOpacity>
        
        <Text style={[
          styles.headerTitle,
          {
            color: theme.colors.text,
            fontSize: theme.fontSize.xl,
            fontWeight: theme.fontWeight.medium,
          }
        ]}>
          Settings
        </Text>
        
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <TopTile navigation={navigation} />
        
        <WeightTile onWeightUpdate={handleWeightUpdate} />
        
        {/* Logout Button */}
        <TouchableOpacity 
          onPress={handleLogout}
          style={[
            styles.logoutButton,
            {
              backgroundColor: theme.colors.danger,
              borderColor: theme.colors.danger,
            }
          ]}
        >
          <Text style={[
            styles.logoutButtonText,
            {
              color: 'white',
              fontSize: theme.fontSize.md,
              fontWeight: theme.fontWeight.medium,
            }
          ]}>
            Sign Out
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const EditProfileScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { backgroundColor: theme.colors.buttonLight }]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </TouchableOpacity>
        
        <Text style={[
          styles.headerTitle,
          {
            color: theme.colors.text,
            fontSize: theme.fontSize.xl,
            fontWeight: theme.fontWeight.medium,
          }
        ]}>
          Edit Profile
        </Text>
        
        <View style={{ width: 40 }} />
      </View>
      
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: theme.colors.text, fontSize: 18 }}>Edit Profile - Coming Soon</Text>
      </View>
    </View>
  );
};

const WorkoutHistoryScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { backgroundColor: theme.colors.buttonLight }]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </TouchableOpacity>
        
        <Text style={[
          styles.headerTitle,
          {
            color: theme.colors.text,
            fontSize: theme.fontSize.xl,
            fontWeight: theme.fontWeight.medium,
          }
        ]}>
          Workout History
        </Text>
        
        <View style={{ width: 40 }} />
      </View>
      
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: theme.colors.text, fontSize: 18 }}>Workout History - Coming Soon</Text>
      </View>
    </View>
  );
};

const StatsScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { backgroundColor: theme.colors.buttonLight }]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </TouchableOpacity>
        
        <Text style={[
          styles.headerTitle,
          {
            color: theme.colors.text,
            fontSize: theme.fontSize.xl,
            fontWeight: theme.fontWeight.medium,
          }
        ]}>
          Statistics
        </Text>
        
        <View style={{ width: 40 }} />
      </View>
      
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: theme.colors.text, fontSize: 18 }}>Statistics - Coming Soon</Text>
      </View>
    </View>
  );
};

const MyWorkoutsScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { backgroundColor: theme.colors.buttonLight }]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </TouchableOpacity>
        
        <Text style={[
          styles.headerTitle,
          {
            color: theme.colors.text,
            fontSize: theme.fontSize.xl,
            fontWeight: theme.fontWeight.medium,
          }
        ]}>
          My Workouts
        </Text>
        
        <View style={{ width: 40 }} />
      </View>
      
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: theme.colors.text, fontSize: 18 }}>My Workouts - Coming Soon</Text>
      </View>
    </View>
  );
};

const MyRoutinesScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { backgroundColor: theme.colors.buttonLight }]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </TouchableOpacity>
        
        <Text style={[
          styles.headerTitle,
          {
            color: theme.colors.text,
            fontSize: theme.fontSize.xl,
            fontWeight: theme.fontWeight.medium,
          }
        ]}>
          My Routines
        </Text>
        
        <View style={{ width: 40 }} />
      </View>
      
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: theme.colors.text, fontSize: 18 }}>My Routines - Coming Soon</Text>
      </View>
    </View>
  );
};

const Stack = createNativeStackNavigator();

export type ProfileStackParamList = {
  ProfileHome: undefined;
  Settings: undefined;
  EditProfile: undefined;
  WorkoutHistory: undefined;
  Stats: undefined;
  MyWorkouts: undefined;
  MyRoutines: undefined;
};

const ProfileStack: React.FC = () => {
  const { theme } = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="ProfileHome"
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: theme.colors.background,
        },
      }}
    >
      <Stack.Screen
        name="ProfileHome"
        component={ProfileHomeScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="WorkoutHistory"
        component={WorkoutHistoryScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Stats"
        component={StatsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="MyWorkouts"
        component={MyWorkoutsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="MyRoutines"
        component={MyRoutinesScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  headerTitle: {
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  logoutButton: {
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  logoutButtonText: {
    letterSpacing: 0.5,
  },
});

export default ProfileStack;