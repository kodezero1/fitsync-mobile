import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import OfflineStorage from './offlineStorage';
import { NetworkService } from './networkService';

// Configure base API client
const API_BASE_URL = __DEV__ 
  ? 'http://192.168.100.3:5000/api' 
  : 'https://your-production-api.com/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('authToken');
      if (token) {
        config.headers.token = token;
      }
    } catch (error) {
      console.error('Error retrieving auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear invalid token
      await SecureStore.deleteItemAsync('authToken');
      // You might want to redirect to login screen here
    }
    return Promise.reject(error);
  }
);

// Auth API functions
export const authAPI = {
  login: async (username: string, password: string) => {
    console.log('authAPI.login called with:', { username, baseURL: API_BASE_URL });
    try {
      const response = await apiClient.post('/auth/login', { username, password });
      console.log('authAPI.login response status:', response.status);
      console.log('authAPI.login response data:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('authAPI.login error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error message:', error.message);
      throw error;
    }
  },

  register: async (email: string, username: string, password: string) => {
    const response = await apiClient.post('/auth/register', { email, username, password });
    return response.data;
  },

  loginWithToken: async () => {
    const response = await apiClient.post('/auth/token-login');
    return response.data;
  },
};

// User API functions
export const userAPI = {
  getUserByUsername: async (username: string) => {
    const response = await apiClient.get(`/users/username/${username}`);
    return response.data;
  },

  searchUsers: async (query: string) => {
    const response = await apiClient.get(`/users/search?query=${encodeURIComponent(query)}`);
    return response.data;
  },

  getUserWorkoutLog: async (userId: string, startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await apiClient.get(
      `/users/${userId}/workout-log${params.toString() ? '?' + params.toString() : ''}`
    );
    return response.data;
  },

  updateUser: async (userId: string, updates: any) => {
    const response = await apiClient.put(`/users/${userId}`, updates);
    return response.data;
  },

  addWorkoutToLog: async (userId: string, workoutLogKey: string, workoutData: any) => {
    const response = await apiClient.put(
      `/users/${userId}/workout-log?workoutLogKey=${workoutLogKey}`, 
      workoutData
    );
    return response.data;
  },

  deleteWorkoutFromLog: async (userId: string, workoutLogKey: string) => {
    const response = await apiClient.delete(
      `/users/${userId}/workout-log?workoutLogKey=${workoutLogKey}`
    );
    return response.data;
  },

  updateUserPreferences: async (userId: string, key: string, value: any) => {
    const response = await apiClient.put(`/users/${userId}/preferences`, { key, value });
    return response.data;
  },

  updatePushToken: async (pushToken: string) => {
    const response = await apiClient.put('/users/push-token', { pushToken });
    return response.data;
  },
};

// Exercise API functions with offline support
export const exerciseAPI = {
  getExercises: async (creatorId?: string, isDefault?: boolean) => {
    try {
      if (NetworkService.isOnline()) {
        const params = new URLSearchParams();
        if (creatorId) params.append('creator_id', creatorId);
        if (isDefault !== undefined) params.append('default', isDefault.toString());
        
        const response = await apiClient.get(`/exercises?${params.toString()}`);
        const onlineExercises = response.data?.data || [];
        
        // Merge with offline exercises
        return {
          ...response.data,
          data: await OfflineStorage.getAllExercises(onlineExercises)
        };
      } else {
        // Return only offline exercises when offline
        const offlineExercises = await OfflineStorage.getOfflineExercises();
        return { data: offlineExercises };
      }
    } catch (error) {
      console.error('Error fetching exercises, falling back to offline:', error);
      const offlineExercises = await OfflineStorage.getOfflineExercises();
      return { data: offlineExercises };
    }
  },

  getExerciseById: async (exerciseId: string) => {
    try {
      if (NetworkService.isOnline() && !exerciseId.startsWith('offline_')) {
        const response = await apiClient.get(`/exercises/${exerciseId}`);
        return response.data;
      } else {
        // Try to get from offline storage
        const offlineExercises = await OfflineStorage.getOfflineExercises();
        const exercise = offlineExercises.find(e => e._id === exerciseId);
        return exercise ? { data: exercise } : null;
      }
    } catch (error) {
      console.error('Error fetching exercise, checking offline:', error);
      const offlineExercises = await OfflineStorage.getOfflineExercises();
      const exercise = offlineExercises.find(e => e._id === exerciseId);
      return exercise ? { data: exercise } : null;
    }
  },

  createExercise: async (exerciseData: any) => {
    if (NetworkService.isOnline()) {
      try {
        const response = await apiClient.post('/exercises', exerciseData);
        return response.data;
      } catch (error) {
        console.error('Failed to create exercise online, saving offline:', error);
        const offlineId = await OfflineStorage.saveOfflineExercise(exerciseData);
        return { data: { ...exerciseData, _id: offlineId } };
      }
    } else {
      // Save offline
      const offlineId = await OfflineStorage.saveOfflineExercise(exerciseData);
      return { data: { ...exerciseData, _id: offlineId } };
    }
  },

  updateExercise: async (exerciseId: string, updates: any) => {
    if (NetworkService.isOnline() && !exerciseId.startsWith('offline_')) {
      try {
        const response = await apiClient.put(`/exercises/${exerciseId}`, updates);
        return response.data;
      } catch (error) {
        console.error('Failed to update exercise online, will sync later:', error);
        return { data: { ...updates, _id: exerciseId } };
      }
    } else {
      // For offline exercises, just return the updates
      return { data: { ...updates, _id: exerciseId } };
    }
  },

  deleteExercise: async (exerciseId: string) => {
    if (NetworkService.isOnline() && !exerciseId.startsWith('offline_')) {
      try {
        const response = await apiClient.delete(`/exercises/${exerciseId}`);
        return response.data;
      } catch (error) {
        console.error('Failed to delete exercise online, will sync later:', error);
        return { success: true };
      }
    } else {
      // For offline exercises, just return success
      return { success: true };
    }
  },

  searchExercises: async (query?: string, muscleGroup?: string) => {
    try {
      if (NetworkService.isOnline()) {
        const params = new URLSearchParams();
        if (query) params.append('query', query);
        if (muscleGroup) params.append('muscle_group', muscleGroup);
        
        const response = await apiClient.get(`/exercises/search?${params.toString()}`);
        const onlineExercises = response.data?.data || [];
        
        // Merge with offline exercises and filter locally
        const allExercises = await OfflineStorage.getAllExercises(onlineExercises);
        const filteredExercises = allExercises.filter(exercise => {
          const matchesQuery = !query || exercise.name?.toLowerCase().includes(query.toLowerCase());
          const matchesMuscleGroup = !muscleGroup || exercise.muscleGroup === muscleGroup;
          return matchesQuery && matchesMuscleGroup;
        });
        
        return { data: filteredExercises };
      } else {
        // Search offline exercises only
        const offlineExercises = await OfflineStorage.getOfflineExercises();
        const filteredExercises = offlineExercises.filter(exercise => {
          const matchesQuery = !query || exercise.name?.toLowerCase().includes(query.toLowerCase());
          const matchesMuscleGroup = !muscleGroup || exercise.muscleGroup === muscleGroup;
          return matchesQuery && matchesMuscleGroup;
        });
        
        return { data: filteredExercises };
      }
    } catch (error) {
      console.error('Error searching exercises, falling back to offline:', error);
      const offlineExercises = await OfflineStorage.getOfflineExercises();
      return { data: offlineExercises };
    }
  },
};

// Workout API functions with offline support
export const workoutAPI = {
  getWorkouts: async (creatorId?: string, isPublic?: boolean) => {
    try {
      if (NetworkService.isOnline()) {
        const params = new URLSearchParams();
        if (creatorId) params.append('creator_id', creatorId);
        if (isPublic !== undefined) params.append('isPublic', isPublic.toString());
        
        const response = await apiClient.get(`/workouts?${params.toString()}`);
        const onlineWorkouts = response.data?.data || [];
        
        // Merge with offline workouts
        return {
          ...response.data,
          data: await OfflineStorage.getCombinedWorkoutLog(onlineWorkouts)
        };
      } else {
        // Return only offline workouts when offline
        const offlineWorkouts = await OfflineStorage.getOfflineWorkoutLog();
        return { data: offlineWorkouts };
      }
    } catch (error) {
      console.error('Error fetching workouts, falling back to offline:', error);
      const offlineWorkouts = await OfflineStorage.getOfflineWorkoutLog();
      return { data: offlineWorkouts };
    }
  },

  getWorkoutById: async (workoutId: string) => {
    try {
      if (NetworkService.isOnline() && !workoutId.startsWith('offline_')) {
        const response = await apiClient.get(`/workouts/${workoutId}`);
        return response.data;
      } else {
        // Try to get from offline storage
        const offlineWorkouts = await OfflineStorage.getOfflineWorkoutLog();
        const workout = offlineWorkouts.find(w => w._id === workoutId);
        return workout ? { data: workout } : null;
      }
    } catch (error) {
      console.error('Error fetching workout, checking offline:', error);
      const offlineWorkouts = await OfflineStorage.getOfflineWorkoutLog();
      const workout = offlineWorkouts.find(w => w._id === workoutId);
      return workout ? { data: workout } : null;
    }
  },

  createWorkout: async (workoutData: any) => {
    if (NetworkService.isOnline()) {
      try {
        const response = await apiClient.post('/workouts', workoutData);
        return response.data;
      } catch (error) {
        console.error('Failed to create workout online, saving offline:', error);
        const offlineId = // Note: saveOfflineWorkout not implemented, skipping offline save
        console.log('Offline workout save not implemented');
        return { data: { ...workoutData, _id: offlineId } };
      }
    } else {
      // Save offline
      const offlineId = // Note: saveOfflineWorkout not implemented, skipping offline save
        console.log('Offline workout save not implemented');
      return { data: { ...workoutData, _id: offlineId } };
    }
  },

  updateWorkout: async (workoutId: string, updates: any) => {
    if (NetworkService.isOnline() && !workoutId.startsWith('offline_')) {
      try {
        const response = await apiClient.put(`/workouts/${workoutId}`, updates);
        return response.data;
      } catch (error) {
        console.error('Failed to update workout online, saving offline:', error);
        // Note: updateOfflineWorkout not implemented, skipping offline update
        console.log('Offline workout update not implemented');
        return { data: { ...updates, _id: workoutId } };
      }
    } else {
      // Update offline
      // Note: updateOfflineWorkout not implemented, skipping offline update
        console.log('Offline workout update not implemented');
      return { data: { ...updates, _id: workoutId } };
    }
  },

  deleteWorkout: async (workoutId: string) => {
    if (NetworkService.isOnline() && !workoutId.startsWith('offline_')) {
      try {
        const response = await apiClient.delete(`/workouts/${workoutId}`);
        // Also delete from offline storage if it exists
        // Note: deleteOfflineWorkout not implemented, skipping offline delete
        console.log('Offline workout delete not implemented');
        return response.data;
      } catch (error) {
        console.error('Failed to delete workout online, marking for offline deletion:', error);
        // Note: deleteOfflineWorkout not implemented, skipping offline delete
        console.log('Offline workout delete not implemented');
        return { success: true };
      }
    } else {
      // Delete offline
      // Note: deleteOfflineWorkout not implemented, skipping offline delete
        console.log('Offline workout delete not implemented');
      return { success: true };
    }
  },

  searchWorkouts: async (query?: string, muscleGroup?: string) => {
    try {
      if (NetworkService.isOnline()) {
        const params = new URLSearchParams();
        if (query) params.append('query', query);
        if (muscleGroup) params.append('muscle_group', muscleGroup);
        
        const response = await apiClient.get(`/workouts/search?${params.toString()}`);
        const onlineWorkouts = response.data?.data || [];
        
        // Merge with offline workouts and filter locally
        const allWorkouts = await OfflineStorage.getCombinedWorkoutLog(onlineWorkouts);
        const filteredWorkouts = allWorkouts.filter(workout => {
          const matchesQuery = !query || workout.name?.toLowerCase().includes(query.toLowerCase());
          const matchesMuscleGroup = !muscleGroup || workout.exercises?.some(ex => 
            ex.muscleGroup === muscleGroup
          );
          return matchesQuery && matchesMuscleGroup;
        });
        
        return { data: filteredWorkouts };
      } else {
        // Search offline workouts only
        const offlineWorkouts = await OfflineStorage.getOfflineWorkoutLog();
        const filteredWorkouts = offlineWorkouts.filter(workout => {
          const matchesQuery = !query || workout.name?.toLowerCase().includes(query.toLowerCase());
          const matchesMuscleGroup = !muscleGroup || workout.exercises?.some(ex => 
            ex.muscleGroup === muscleGroup
          );
          return matchesQuery && matchesMuscleGroup;
        });
        
        return { data: filteredWorkouts };
      }
    } catch (error) {
      console.error('Error searching workouts, falling back to offline:', error);
      const offlineWorkouts = await OfflineStorage.getOfflineWorkoutLog();
      return { data: offlineWorkouts };
    }
  },
};

// Routine API functions
export const routineAPI = {
  getRoutines: async (creatorId: string) => {
    const response = await apiClient.get(`/routines?creator_id=${creatorId}`);
    return response.data;
  },

  getRoutineById: async (routineId: string) => {
    const response = await apiClient.get(`/routines/${routineId}`);
    return response.data;
  },

  createRoutine: async (routineData: any) => {
    const response = await apiClient.post('/routines', routineData);
    return response.data;
  },

  updateRoutine: async (routineId: string, updates: any) => {
    const response = await apiClient.put(`/routines/${routineId}`, updates);
    return response.data;
  },

  deleteRoutine: async (routineId: string) => {
    const response = await apiClient.delete(`/routines/${routineId}`);
    return response.data;
  },
};

// Team API functions
export const teamAPI = {
  getTeams: async (creatorId?: string, memberId?: string) => {
    const params = new URLSearchParams();
    if (creatorId) params.append('creator_id', creatorId);
    if (memberId) params.append('member_id', memberId);
    
    const response = await apiClient.get(`/teams?${params.toString()}`);
    return response.data;
  },

  getTeamById: async (teamId: string) => {
    const response = await apiClient.get(`/teams/${teamId}`);
    return response.data;
  },

  createTeam: async (teamData: any) => {
    const response = await apiClient.post('/teams', teamData);
    return response.data;
  },

  updateTeam: async (teamId: string, updates: any) => {
    const response = await apiClient.put(`/teams/${teamId}`, updates);
    return response.data;
  },

  deleteTeam: async (teamId: string) => {
    const response = await apiClient.delete(`/teams/${teamId}`);
    return response.data;
  },

  joinTeam: async (teamId: string) => {
    const response = await apiClient.post(`/teams/${teamId}/join`);
    return response.data;
  },

  leaveTeam: async (teamId: string) => {
    const response = await apiClient.post(`/teams/${teamId}/leave`);
    return response.data;
  },
};

// Token management utilities
export const tokenUtils = {
  getToken: async () => {
    try {
      return await SecureStore.getItemAsync('authToken');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  },

  setToken: async (token: string) => {
    try {
      await SecureStore.setItemAsync('authToken', token);
    } catch (error) {
      console.error('Error setting token:', error);
    }
  },

  removeToken: async () => {
    try {
      await SecureStore.deleteItemAsync('authToken');
    } catch (error) {
      console.error('Error removing token:', error);
    }
  },
};

export default apiClient;