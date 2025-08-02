import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import WorkoutLogScreen from '../screens/log/WorkoutLogScreen';

const LogWorkoutScreen = () => {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
      <Text style={{ color: theme.colors.text, fontSize: 18 }}>Log Workout</Text>
    </View>
  );
};

const ExerciseDetailScreen = () => {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
      <Text style={{ color: theme.colors.text, fontSize: 18 }}>Exercise Detail</Text>
    </View>
  );
};

const WorkoutTimerScreen = () => {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
      <Text style={{ color: theme.colors.text, fontSize: 18 }}>Workout Timer</Text>
    </View>
  );
};

const Stack = createNativeStackNavigator();

export type LogStackParamList = {
  WorkoutLog: undefined;
  LogWorkout: { workoutId?: string };
  ExerciseDetail: { exerciseId: string };
  WorkoutTimer: undefined;
};

const LogStack: React.FC = () => {
  const { theme } = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="WorkoutLog"
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: theme.colors.background,
        },
      }}
    >
      <Stack.Screen
        name="WorkoutLog"
        options={{
          headerShown: false,
        }}
      >
        {({ navigation }) => <WorkoutLogScreen navigation={navigation} />}
      </Stack.Screen>
      <Stack.Screen
        name="LogWorkout"
        component={LogWorkoutScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ExerciseDetail"
        component={ExerciseDetailScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="WorkoutTimer"
        component={WorkoutTimerScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default LogStack;