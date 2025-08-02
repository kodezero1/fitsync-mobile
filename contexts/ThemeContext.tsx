import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme, darkTheme, Theme, AccentColor, accentColors } from '../constants/themes';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  accentColor: AccentColor;
  setAccentColor: (color: AccentColor) => void;
  currentTheme: Theme;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [accentColor, setAccentColorState] = useState<AccentColor>(accentColors[5]); // Default blue

  const currentTheme = isDark ? darkTheme : lightTheme;
  
  // Apply accent color to theme
  const theme: Theme = {
    ...currentTheme,
    colors: {
      ...currentTheme.colors,
      accent: accentColor.accent,
      accentText: accentColor.accentText,
      primary: accentColor.accent,
      notification: accentColor.accent,
    },
  };

  const toggleTheme = async () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    try {
      await AsyncStorage.setItem('theme', newTheme ? 'dark' : 'light');
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const setAccentColor = async (color: AccentColor) => {
    setAccentColorState(color);
    try {
      await AsyncStorage.setItem('accentColor', JSON.stringify(color));
    } catch (error) {
      console.error('Error saving accent color preference:', error);
    }
  };

  // Load saved preferences on mount
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('theme');
        const savedAccentColor = await AsyncStorage.getItem('accentColor');

        if (savedTheme) {
          setIsDark(savedTheme === 'dark');
        }

        if (savedAccentColor) {
          const parsedAccentColor = JSON.parse(savedAccentColor);
          setAccentColorState(parsedAccentColor);
        }
      } catch (error) {
        console.error('Error loading preferences:', error);
      }
    };

    loadPreferences();
  }, []);

  const value: ThemeContextType = {
    theme,
    isDark,
    toggleTheme,
    accentColor,
    setAccentColor,
    currentTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};