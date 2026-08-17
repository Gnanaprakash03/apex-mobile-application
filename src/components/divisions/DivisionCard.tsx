import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import Card from '../ui/Card';
import Text from '../ui/Text';
import { THEME } from '../../constants/themes';
import { DivisionType } from '../../types/apex';
import { DIVISIONS } from '../../constants/divisions';
import { POINTS_PER_RATING_UNIT } from '../../utils/progression';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

interface DivisionCardProps {
  divisionKey: DivisionType;
  rating: number;
  progress: number;
  pointsToday: number;
  onPress?: () => void;
}

export function DivisionCard({ 
  divisionKey, 
  rating, 
  progress, 
  pointsToday, 
  onPress 
}: DivisionCardProps) {
  const division = DIVISIONS[divisionKey];

  return (
    <Card style={styles.card}>
      <TouchableOpacity 
        activeOpacity={onPress ? 0.75 : 1} 
        onPress={onPress} 
        disabled={!onPress}
      >
        <View style={styles.topRow}>
          <View style={styles.left}>
            <View style={[styles.iconBox, { backgroundColor: division.color + '0C' }]}>
              <MaterialCommunityIcons name={division.icon as any} size={18} color={division.color} />
            </View>
            <Text variant="subtitle" style={styles.name}>{division.name}</Text>
          </View>
          
          <View style={styles.right}>
            <Text variant="subtitle" style={[styles.ratingText, { color: division.color }]}>{rating}</Text>
            {pointsToday > 0 && (
              <Text variant="caption" style={[styles.pointsToday, { color: division.color }]}>
                +{pointsToday} TODAY
              </Text>
            )}
          </View>
        </View>

        {/* Progress Toward Next Rating Unit Bar */}
        <View style={styles.progressRow}>
          <View style={styles.barBg}>
            <View style={[styles.barFill, { width: `${(progress / POINTS_PER_RATING_UNIT) * 100}%`, backgroundColor: division.color }]} />
          </View>
          <Text variant="caption" style={styles.progressFraction}>
            {progress} / {POINTS_PER_RATING_UNIT} TO NEXT
          </Text>
        </View>
      </TouchableOpacity>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: THEME.spacing.md,
    marginVertical: THEME.spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: THEME.radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: THEME.spacing.sm,
  },
  name: {
    fontSize: 14,
  },
  right: {
    alignItems: 'flex-end',
  },
  ratingText: {
    fontSize: 16,
    fontFamily: THEME.typography.fonts.mono,
    fontWeight: THEME.typography.weights.heavy,
  },
  pointsToday: {
    fontSize: 8,
    fontWeight: THEME.typography.weights.bold,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: THEME.spacing.md,
  },
  barBg: {
    flex: 1,
    height: 2,
    backgroundColor: THEME.colors.border,
    borderRadius: THEME.radius.full,
    marginRight: THEME.spacing.md,
  },
  barFill: {
    height: '100%',
    borderRadius: THEME.radius.full,
  },
  progressFraction: {
    fontSize: 8,
    color: THEME.colors.textMuted,
    fontFamily: THEME.typography.fonts.mono,
  },
});

export default DivisionCard;
