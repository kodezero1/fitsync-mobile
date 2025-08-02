import React from 'react';
import { Switch, SwitchProps, View, Text, StyleSheet } from 'react-native';

interface Props extends Partial<SwitchProps> {
  onChange: () => void;
  checked: boolean;
  label?: string;
  disabled?: boolean;
}

const Toggle: React.FC<Props> = ({
  onChange,
  checked,
  label,
  disabled = false,
  ...props
}) => {
  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, disabled && styles.labelDisabled]}>
          {label}
        </Text>
      )}
      <Switch
        value={checked}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{
          false: '#767577',
          true: '#FF6B35',
        }}
        thumbColor={checked ? '#ffffff' : '#f4f3f4'}
        ios_backgroundColor="#3e3e3e"
        {...props}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  label: {
    fontSize: 16,
    color: '#333',
    flex: 1,
    marginRight: 16,
  },
  labelDisabled: {
    color: '#999',
  },
});

export default Toggle;