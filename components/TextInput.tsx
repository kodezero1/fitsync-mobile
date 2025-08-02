import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  TextInput as RNTextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
} from 'react-native';

interface Props extends Partial<TextInputProps> {
  onChange: (inputText: string) => void;
  onFocus?: (inputText: string) => void;
  onBlur?: (inputText: string) => void;
  inputName: string;
  debounceTime?: number;
  labelText?: string;
  placeholder?: string;
  error?: string;
  clearable?: boolean;
}

const TextInput: React.FC<Props> = ({
  onChange,
  onFocus,
  onBlur,
  inputName,
  debounceTime = 0,
  labelText,
  placeholder,
  error,
  clearable = true,
  style,
  ...props
}) => {
  const textInputRef = useRef<RNTextInput>(null);
  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout>();

  const handleTextChange = useCallback((inputText: string) => {
    setText(inputText);
    
    if (debounceTime > 0) {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      debounceRef.current = setTimeout(() => {
        onChange(inputText);
      }, debounceTime);
    } else {
      onChange(inputText);
    }
  }, [onChange, debounceTime]);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.(text);
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.(text);
  };

  const handleClear = () => {
    setText('');
    onChange('');
    textInputRef.current?.focus();
  };

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return (
    <View style={[styles.container, style]}>
      {labelText && (
        <Text style={styles.label}>{labelText}</Text>
      )}
      
      <View style={styles.inputContainer}>
        <RNTextInput
          ref={textInputRef}
          value={text}
          onChangeText={handleTextChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          style={[
            styles.textInput,
            isFocused && styles.textInputFocused,
            error && styles.textInputError,
          ]}
          placeholderTextColor="#999"
          {...props}
        />
        
        {clearable && text.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClear}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '300',
    marginBottom: 4,
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '400',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    backgroundColor: 'transparent',
  },
  textInputFocused: {
    borderColor: '#FF6B35',
    borderWidth: 1,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 107, 53, 0.05)',
    paddingHorizontal: 8,
  },
  textInputError: {
    borderColor: '#ff4444',
  },
  clearButton: {
    position: 'absolute',
    right: 8,
    padding: 4,
  },
  clearButtonText: {
    color: '#999',
    fontSize: 16,
  },
  errorText: {
    fontSize: 12,
    color: '#ff4444',
    marginTop: 4,
  },
});

export default TextInput;