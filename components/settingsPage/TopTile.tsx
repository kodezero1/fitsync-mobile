import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { AccentColor, accentColors } from '../../constants/themes';
import { useAuth } from '../../contexts/AuthContext';

interface TopTileProps {
  navigation?: any;
}

const TopTile: React.FC<TopTileProps> = ({ navigation }) => {
  const { theme, accentColor, toggleTheme, setAccentColor } = useTheme();
  const { user } = useAuth();

  // Settings state - in real app, these would come from user preferences
  const [settings, setSettings] = useState({
    showDateBarInLog: true,
    showMuscleIconsInLog: true,
    showExerciseChartsInLog: true,
    showProfileBio: true,
    weightUnit: 'lb',
    distanceUnit: 'mi',
  });

  const handleToggleSetting = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    // TODO: Save to API
  };

  const handleUnitChange = (type: 'weightUnit' | 'distanceUnit', value: string) => {
    setSettings(prev => ({ ...prev, [type]: value }));
    // TODO: Save to API
  };

  const handleAccentColorChange = (color: AccentColor) => {
    setAccentColor(color);
    // TODO: Save to API
  };

  const handleManageMembership = () => {
    // TODO: Navigate to membership management
    console.log('Manage membership');
  };

  const SettingRow = ({ 
    title, 
    value, 
    onToggle 
  }: { 
    title: string; 
    value: boolean; 
    onToggle: () => void; 
  }) => (
    <View style={styles.settingRow}>
      <Text style={[
        styles.settingLabel,
        {
          color: theme.colors.text,
          fontSize: theme.fontSize.md,
          fontWeight: theme.fontWeight.normal,
        }
      ]}>
        {title}
      </Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ 
          false: theme.colors.buttonLight, 
          true: theme.colors.accent + '80' // 50% opacity
        }}
        thumbColor={value ? theme.colors.accent : theme.colors.textLight}
      />
    </View>
  );

  const UnitButtonGroup = ({ 
    title, 
    options, 
    selected, 
    onSelect 
  }: { 
    title: string; 
    options: string[]; 
    selected: string; 
    onSelect: (value: string) => void; 
  }) => (
    <View style={styles.unitGroup}>
      <Text style={[
        styles.settingLabel,
        {
          color: theme.colors.text,
          fontSize: theme.fontSize.md,
          fontWeight: theme.fontWeight.normal,
          marginBottom: 8,
        }
      ]}>
        {title}
      </Text>
      <View style={styles.buttonGroup}>
        {options.map((option) => (
          <TouchableOpacity
            key={option}
            onPress={() => onSelect(option)}
            style={[
              styles.unitButton,
              {
                backgroundColor: selected === option ? theme.colors.accent : theme.colors.buttonLight,
                borderColor: theme.colors.accent,
              }
            ]}
          >
            <Text style={[
              styles.unitButtonText,
              {
                color: selected === option ? theme.colors.accentText : theme.colors.text,
                fontSize: theme.fontSize.sm,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={theme.colors.profileGradient}
      style={[styles.container, { 
        borderColor: theme.colors.border,
        shadowColor: theme.colors.boxShadow 
      }]}
    >
      <View>
        {/* Log Preferences */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            {
              color: theme.colors.text,
              fontSize: theme.fontSize.lg,
              fontWeight: theme.fontWeight.medium,
              letterSpacing: theme.letterSpacing.wide,
            }
          ]}>
            Log Preferences
          </Text>
          
          <SettingRow
            title="Date Bar"
            value={settings.showDateBarInLog}
            onToggle={() => handleToggleSetting('showDateBarInLog')}
          />
          
          <SettingRow
            title="Muscle Icons"
            value={settings.showMuscleIconsInLog}
            onToggle={() => handleToggleSetting('showMuscleIconsInLog')}
          />
          
          <SettingRow
            title="Exercise Charts"
            value={settings.showExerciseChartsInLog}
            onToggle={() => handleToggleSetting('showExerciseChartsInLog')}
          />
        </View>

        {/* Profile Preferences */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            {
              color: theme.colors.text,
              fontSize: theme.fontSize.lg,
              fontWeight: theme.fontWeight.medium,
              letterSpacing: theme.letterSpacing.wide,
            }
          ]}>
            Profile Preferences
          </Text>
          
          <SettingRow
            title="Show Bio"
            value={settings.showProfileBio}
            onToggle={() => handleToggleSetting('showProfileBio')}
          />
        </View>

        {/* Units */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            {
              color: theme.colors.text,
              fontSize: theme.fontSize.lg,
              fontWeight: theme.fontWeight.medium,
              letterSpacing: theme.letterSpacing.wide,
            }
          ]}>
            Units
          </Text>
          
          <UnitButtonGroup
            title="Weight"
            options={['lb', 'kg']}
            selected={settings.weightUnit}
            onSelect={(value) => handleUnitChange('weightUnit', value)}
          />
          
          <UnitButtonGroup
            title="Distance"
            options={['mi', 'km']}
            selected={settings.distanceUnit}
            onSelect={(value) => handleUnitChange('distanceUnit', value)}
          />
        </View>

        {/* Theme */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            {
              color: theme.colors.text,
              fontSize: theme.fontSize.lg,
              fontWeight: theme.fontWeight.medium,
              letterSpacing: theme.letterSpacing.wide,
            }
          ]}>
            Theme
          </Text>
          
          <View style={styles.settingRow}>
            <Text style={[
              styles.settingLabel,
              {
                color: theme.colors.text,
                fontSize: theme.fontSize.md,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              Dark Mode
            </Text>
            <Switch
              value={theme.type === 'dark'}
              onValueChange={toggleTheme}
              trackColor={{ 
                false: theme.colors.buttonLight, 
                true: theme.colors.accent + '80' 
              }}
              thumbColor={theme.type === 'dark' ? theme.colors.accent : theme.colors.textLight}
            />
          </View>

          {/* Accent Color Picker */}
          <View style={styles.colorSection}>
            <Text style={[
              styles.settingLabel,
              {
                color: theme.colors.text,
                fontSize: theme.fontSize.md,
                fontWeight: theme.fontWeight.normal,
                marginBottom: 12,
              }
            ]}>
              Accent Color
            </Text>
            
            <View style={styles.colorGrid}>
              {accentColors.map((color) => (
                <TouchableOpacity
                  key={color.title}
                  onPress={() => handleAccentColorChange(color)}
                  style={[
                    styles.colorSwatch,
                    {
                      backgroundColor: color.accent,
                      borderColor: accentColor.title === color.title ? theme.colors.text : 'transparent',
                    }
                  ]}
                >
                  {accentColor.title === color.title && (
                    <Ionicons 
                      name="checkmark" 
                      size={14} 
                      color={color.accentText} 
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Account */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            {
              color: theme.colors.text,
              fontSize: theme.fontSize.lg,
              fontWeight: theme.fontWeight.medium,
              letterSpacing: theme.letterSpacing.wide,
            }
          ]}>
            Account
          </Text>
          
          {user?.subscription?.active && (
            <TouchableOpacity
              onPress={handleManageMembership}
              style={[styles.linkRow, { borderBottomColor: theme.colors.border }]}
            >
              <Text style={[
                styles.linkText,
                {
                  color: theme.colors.accent,
                  fontSize: theme.fontSize.md,
                  fontWeight: theme.fontWeight.normal,
                }
              ]}>
                Manage Membership
              </Text>
              <Ionicons name="chevron-forward" size={16} color={theme.colors.textLight} />
            </TouchableOpacity>
          )}
          
          <View style={styles.infoRow}>
            <Text style={[
              styles.infoLabel,
              {
                color: theme.colors.textLight,
                fontSize: theme.fontSize.sm,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              Role
            </Text>
            <Text style={[
              styles.infoValue,
              {
                color: theme.colors.text,
                fontSize: theme.fontSize.sm,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              {user?.isAdmin ? 'Admin' : 'Member'}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={[
              styles.infoLabel,
              {
                color: theme.colors.textLight,
                fontSize: theme.fontSize.sm,
                fontWeight: theme.fontWeight.normal,
              }
            ]}>
              User ID
            </Text>
            <Text style={[
              styles.infoValue,
              {
                color: theme.colors.text,
                fontSize: theme.fontSize.xs,
                fontWeight: theme.fontWeight.normal,
                fontFamily: 'monospace',
              }
            ]}>
              {user?._id}
            </Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 8, // 0.5rem equivalent
    padding: 16,
    maxHeight: 600, // Prevent excessive height
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingLabel: {
    letterSpacing: 0.5,
  },
  unitGroup: {
    marginBottom: 16,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  unitButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 5,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  unitButtonText: {
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  colorSection: {
    marginTop: 16,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorSwatch: {
    width: 32,
    height: 32,
    borderRadius: 5,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  linkText: {
    letterSpacing: 0.5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  infoLabel: {
    letterSpacing: 0.5,
  },
  infoValue: {
    letterSpacing: 0.5,
    flex: 1,
    textAlign: 'right',
  },
});

export default TopTile;