import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { THEME } from '../../constants/themes';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  accent?: boolean;
}

export function Card({ children, style, accent = false }: CardProps) {
  return (
    <View style={[
      styles.card,
      accent ? styles.accentCard : null,
      style
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.colors.surface,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.md,
    padding: THEME.spacing.lg,
    marginVertical: THEME.spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  accentCard: {
    borderColor: THEME.colors.borderMetallic,
    shadowColor: THEME.colors.gold,
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
});

export default Card;
