import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { accentColors, AccentColor } from '../constants/themes';
import Toggle from './Toggle';

const ThemeToggle: React.FC = () => {
  const { theme, isDark, toggleTheme, accentColor, setAccentColor } = useTheme();

  const renderAccentColorOption = (color: AccentColor) => (
    <TouchableOpacity
      key={color.title}
      style={[
        styles.colorOption,
        { backgroundColor: color.accent },
        accentColor.title === color.title && styles.selectedColor,
      ]}
      onPress={() => setAccentColor(color)}
    >
      <Text style={[styles.colorText, { color: color.accentText }]}>
        {color.title.charAt(0)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Theme Settings
      </Text>

      {/* Dark Mode Toggle */}
      <View style={styles.section}>
        <Toggle
          label="Dark Mode"
          checked={isDark}
          onChange={toggleTheme}
        />
      </View>

      {/* Accent Color Selection */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Accent Color
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.colorScrollView}
        >
          {accentColors.map(renderAccentColorOption)}
        </ScrollView>
      </View>

      {/* Current Theme Preview */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Preview
        </Text>
        <View style={[styles.previewCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.previewText, { color: theme.colors.text }]}>
            Sample Text
          </Text>
          <View style={[styles.previewAccent, { backgroundColor: theme.colors.accent }]} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 8,
    margin: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  colorScrollView: {
    flexDirection: 'row',
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: '#000',
    borderWidth: 3,
  },
  colorText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  previewCard: {
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewText: {
    fontSize: 16,
  },
  previewAccent: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
});

export default ThemeToggle;