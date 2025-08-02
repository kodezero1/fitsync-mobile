import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../contexts/ThemeContext';
import BuilderScreen from '../screens/builder/BuilderScreen';


const Stack = createNativeStackNavigator();

export type BuilderStackParamList = {
  BuilderHome: undefined;
};

const BuilderStack: React.FC = () => {
  const { theme } = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="BuilderHome"
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: theme.colors.background,
        },
      }}
    >
      <Stack.Screen
        name="BuilderHome"
        component={BuilderScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default BuilderStack;