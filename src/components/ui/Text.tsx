import React from 'react';
import { Text as RNText, StyleSheet, TextStyle, StyleProp, TextProps as RNTextProps } from 'react-native';
import { THEME } from '../../constants/themes';

export type TextVariant = 'display' | 'title' | 'subtitle' | 'body' | 'caption' | 'accent';

interface TextProps extends RNTextProps {
  variant?: TextVariant;
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
}

export function Text({ variant = 'body', style, children, ...props }: TextProps) {
  const getVariantStyle = (): TextStyle => {
    switch (variant) {
      case 'display':
        return {
          fontFamily: THEME.typography.fonts.serif,
          fontSize: THEME.typography.sizes.ovrDisplay,
          fontWeight: THEME.typography.weights.heavy,
          color: THEME.colors.text,
          letterSpacing: THEME.typography.letterSpacing.tight,
        };
      case 'title':
        return {
          fontFamily: THEME.typography.fonts.serif,
          fontSize: THEME.typography.sizes.xxl,
          fontWeight: THEME.typography.weights.bold,
          color: THEME.colors.text,
          letterSpacing: THEME.typography.letterSpacing.normal,
        };
      case 'subtitle':
        return {
          fontFamily: THEME.typography.fonts.serif,
          fontSize: THEME.typography.sizes.lg,
          fontWeight: THEME.typography.weights.semibold,
          color: THEME.colors.text,
        };
      case 'body':
        return {
          fontFamily: THEME.typography.fonts.sans,
          fontSize: THEME.typography.sizes.md,
          fontWeight: THEME.typography.weights.regular,
          color: THEME.colors.textSecondary,
        };
      case 'caption':
        return {
          fontFamily: THEME.typography.fonts.mono,
          fontSize: THEME.typography.sizes.xs,
          fontWeight: THEME.typography.weights.regular,
          color: THEME.colors.textMuted,
          letterSpacing: THEME.typography.letterSpacing.wide,
          textTransform: 'uppercase',
        };
      case 'accent':
        return {
          fontFamily: THEME.typography.fonts.mono,
          fontSize: THEME.typography.sizes.sm,
          fontWeight: THEME.typography.weights.semibold,
          color: THEME.colors.textAccent,
          letterSpacing: THEME.typography.letterSpacing.extraWide,
          textTransform: 'uppercase',
        };
      default:
        return {};
    }
  };

  return (
    <RNText style={[styles.base, getVariantStyle(), style]} {...props}>
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  base: {
    // Default fallback
  },
});

export default Text;
