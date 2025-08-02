import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authAPI, tokenUtils } from '../services/api';

export interface User {
  _id: string;
  username: string;
  email?: string;
  bio?: string;
  profileImgUrl?: string;
  subscription: {
    active: boolean;
    plan: 'free' | 'month' | 'year' | 'infinite';
  };
  preferences: {
    weightUnit: 'lb' | 'kg';
    distanceUnit: 'mi' | 'km';
    showDateBarInLog: boolean;
    showMuscleIconsInLog: boolean;
    showExerciseChartsInLog: boolean;
    showProfileBio: boolean;
    showDupesInWorkoutNameSearch: boolean;
    setPresets: string[];
  };
}

export interface AuthResponse {
  success: boolean;
  userData: User;
  token: string;
  message?: string;
}

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ username, password }: { username: string; password: string }) => {
      const data = await authAPI.login(username, password);
      return data as AuthResponse;
    },
    onSuccess: async (data) => {
      if (data.success && data.token) {
        await tokenUtils.setToken(data.token);
        queryClient.setQueryData(['currentUser'], data.userData);
      }
    },
  });
};

export const useRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      email, 
      username, 
      password 
    }: { 
      email: string; 
      username: string; 
      password: string; 
    }) => {
      const data = await authAPI.register(email, username, password);
      return data as AuthResponse;
    },
    onSuccess: async (data) => {
      if (data.success && data.token) {
        await tokenUtils.setToken(data.token);
        queryClient.setQueryData(['currentUser'], data.userData);
      }
    },
  });
};

export const useTokenLogin = () => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const token = await tokenUtils.getToken();
      if (!token) {
        throw new Error('No token found');
      }
      
      const data = await authAPI.loginWithToken();
      if (data.success) {
        return data.userData as User;
      }
      throw new Error('Token login failed');
    },
    enabled: false, // We'll trigger this manually
    retry: false,
    staleTime: Infinity, // User data doesn't go stale
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await tokenUtils.removeToken();
    },
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(['currentUser'], null);
    },
  });
};

export const useCurrentUser = () => {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: () => {
      // This will be set by login/register mutations or token login
      throw new Error('User not authenticated');
    },
    enabled: false,
    retry: false,
    staleTime: Infinity,
  });
};