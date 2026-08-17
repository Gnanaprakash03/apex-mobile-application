import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import Card from '../ui/Card';
import Text from '../ui/Text';
import HoldToComplete from './HoldToComplete';
import DivisionContribution from './DivisionContribution';
import { Habit } from '../../types/habits';
import { THEME } from '../../constants/themes';
import { DIVISIONS } from '../../constants/divisions';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

interface HabitCardProps {
  habit: Habit;
  completed: boolean;
  onComplete?: () => void;
  onUndo?: () => void;
  onEdit?: () => void;
}

export function HabitCard({ 
  habit, 
  completed, 
  onComplete, 
  onUndo, 
  onEdit 
}: HabitCardProps) {
  const primaryDiv = DIVISIONS[habit.category];

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        {/* Habit Information Details */}
        <TouchableOpacity 
          activeOpacity={onEdit ? 0.75 : 1} 
          onPress={onEdit} 
          style={styles.infoContainer}
          disabled={!onEdit}
        >
          <View style={styles.titleRow}>
            <Text variant="subtitle" style={[styles.title, completed && styles.textCompleted]}>
              {habit.name}
            </Text>
            {habit.currentStreak > 0 && (
              <View style={styles.streakContainer}>
                <Text style={styles.streakText}>🔥 {habit.currentStreak}</Text>
              </View>
            )}
          </View>
          <Text variant="body" style={styles.description} numberOfLines={2}>
            {habit.description}
          </Text>
          <View style={styles.badgesContainer}>
            <DivisionContribution contributions={habit.pointContributions} />
          </View>
        </TouchableOpacity>

        {/* Action Toggle Area */}
        <View style={styles.actionContainer}>
          {completed ? (
            <TouchableOpacity 
              activeOpacity={0.8} 
              onPress={onUndo} 
              disabled={!onUndo}
              style={styles.completedBadge}
            >
              <MaterialCommunityIcons name="check-circle" size={24} color={completed && !onUndo ? THEME.colors.border : THEME.colors.gold} />
              {onUndo && <Text variant="caption" style={styles.undoText}>UNDO</Text>}
            </TouchableOpacity>
          ) : (
            <HoldToComplete 
              completed={completed} 
              onComplete={onComplete || (() => {})} 
              color={primaryDiv?.color || THEME.colors.gold} 
              disabled={!onComplete}
            />
          )}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: THEME.spacing.md,
    marginVertical: THEME.spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoContainer: {
    flex: 1,
    paddingRight: THEME.spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    marginRight: THEME.spacing.sm,
  },
  textCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.4,
  },
  streakContainer: {
    backgroundColor: '#1E1408',
    borderRadius: THEME.radius.xs,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: '#3D240E',
  },
  streakText: {
    fontFamily: THEME.typography.fonts.mono,
    fontSize: 9,
    color: '#FF9F1C',
    fontWeight: THEME.typography.weights.heavy,
  },
  description: {
    fontSize: 12,
    lineHeight: 16,
    color: THEME.colors.textSecondary,
    marginBottom: THEME.spacing.sm,
  },
  badgesContainer: {
    marginTop: THEME.spacing.xs,
  },
  actionContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
  },
  completedBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoText: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    marginTop: 2,
    fontWeight: THEME.typography.weights.bold,
  },
});

export default HabitCard;
