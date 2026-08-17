import React from 'react';
import { StyleSheet, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { THEME } from '../../constants/themes';
import { Text } from './Text';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'text';
  style?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle;
  disabled?: boolean;
}

export function Button({ 
  title, 
  onPress, 
  variant = 'primary', 
  style, 
  textStyle, 
  disabled = false 
}: ButtonProps) {
  
  const getButtonStyle = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: THEME.colors.gold,
          borderColor: THEME.colors.gold,
        };
      case 'secondary':
        return {
          backgroundColor: THEME.colors.surfaceElevated,
          borderColor: THEME.colors.borderHighContrast,
        };
      case 'text':
        return {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          borderWidth: 0,
          paddingVertical: THEME.spacing.sm,
          paddingHorizontal: THEME.spacing.sm,
        };
    }
  };

  const getButtonTextStyle = () => {
    switch (variant) {
      case 'primary':
        return {
          color: '#000000', // Stark dark text against gold fill
          fontWeight: THEME.typography.weights.bold,
        };
      case 'secondary':
        return {
          color: THEME.colors.text,
          fontWeight: THEME.typography.weights.semibold,
        };
      case 'text':
        return {
          color: THEME.colors.textAccent,
          fontWeight: THEME.typography.weights.semibold,
        };
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        getButtonStyle(),
        disabled && styles.disabled,
        style
      ]}
    >
      <Text style={[styles.text, getButtonTextStyle(), textStyle]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: THEME.spacing.md,
    paddingHorizontal: THEME.spacing.xl,
    borderRadius: THEME.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginVertical: THEME.spacing.xs,
  },
  text: {
    fontSize: THEME.typography.sizes.md,
    letterSpacing: THEME.typography.letterSpacing.normal,
  },
  disabled: {
    opacity: 0.5,
  },
});

export default Button;
