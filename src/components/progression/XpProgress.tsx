import React from 'react';
import { StyleSheet, View } from 'react-native';
import { THEME } from '../../constants/themes';
import Text from '../ui/Text';
import { getXpProgressForLevel, getEvolutionStage } from '../../utils/progression';

interface XpProgressProps {
  xp: number;
  ovr: number;
  level: number;
  todayScore?: number;
}

export function XpProgress({ xp, ovr, level, todayScore = 0 }: XpProgressProps) {
  const xpProgress = getXpProgressForLevel(xp, level);
  const nextStage = getEvolutionStage(level + 1);

  let nextGateLabel = '';
  
  if (level >= 9) {
    nextGateLabel = 'MAX LEVEL PROTOCOL ACTIVE';
  } else if (nextStage) {
    const xpNeeded = Math.max(0, nextStage.minXp - xp);
    const ovrNeeded = Math.max(0, nextStage.minOvr - ovr);
    
    if (xpNeeded > 0 && ovrNeeded > 0) {
      nextGateLabel = `${xpNeeded} XP · ${ovrNeeded} OVR TO NEXT LEVEL`;
    } else if (xpNeeded > 0) {
      nextGateLabel = `${xpNeeded} XP TO NEXT LEVEL`;
    } else if (ovrNeeded > 0) {
      nextGateLabel = `${ovrNeeded} OVR TO NEXT LEVEL`;
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.textRow}>
        <Text variant="caption" style={styles.label}>PROGRESSION</Text>
        <Text variant="caption" style={styles.values}>
          {level >= 9 ? 'MAX LEVEL' : `${xp} / ${xpProgress.nextLevelXp} XP`}
          {todayScore > 0 && level < 9 && (
            <Text style={styles.todayXp}> (+{todayScore} TODAY)</Text>
          )}
        </Text>
      </View>
      
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${xpProgress.progressPercent}%` }]} />
      </View>

      {nextGateLabel !== '' && (
        <Text variant="caption" style={styles.gateLabel}>
          {nextGateLabel}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: THEME.spacing.sm,
  },
  textRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontSize: 8,
    color: THEME.colors.textMuted,
  },
  values: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    fontFamily: THEME.typography.fonts.mono,
  },
  todayXp: {
    color: THEME.colors.gold,
    fontWeight: THEME.typography.weights.bold,
  },
  barBg: {
    height: 3,
    backgroundColor: THEME.colors.border,
    borderRadius: THEME.radius.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: THEME.colors.gold,
  },
  gateLabel: {
    fontSize: 8,
    color: THEME.colors.gold,
    marginTop: 6,
    textAlign: 'right',
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
});

export default XpProgress;
