import React from 'react';
import { StyleSheet, View } from 'react-native';
import { THEME } from '../../constants/themes';
import Text from '../ui/Text';
import Card from '../ui/Card';

interface DailyScoreProps {
  dailyScore: number;
  completedCount: number;
  totalCount: number;
}

export function DailyScore({ dailyScore, completedCount, totalCount }: DailyScoreProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <View>
          <Text variant="caption" style={styles.title}>DAILY SCORE</Text>
          <Text variant="body" style={styles.subtext}>
            {completedCount} OF {totalCount} PROTOCOLS COMPLETED
          </Text>
        </View>
        
        <View style={styles.scoreContainer}>
          <Text variant="display" style={styles.scoreText}>
            {dailyScore}<Text variant="subtitle" style={styles.scoreMax}>/100</Text>
          </Text>
        </View>
      </View>
      
      {/* Visual indicator slider */}
      <View style={styles.meterBg}>
        <View style={[styles.meterFill, { width: `${dailyScore}%` }]} />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: THEME.spacing.md,
  },
  title: {
    fontSize: 8,
    color: THEME.colors.textMuted,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  subtext: {
    fontSize: 11,
    color: THEME.colors.textSecondary,
    marginTop: 2,
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  scoreText: {
    fontSize: 30,
    lineHeight: 34,
    color: THEME.colors.text,
  },
  scoreMax: {
    fontSize: 12,
    color: THEME.colors.textMuted,
  },
  meterBg: {
    height: 2,
    backgroundColor: THEME.colors.border,
    borderRadius: THEME.radius.full,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    backgroundColor: THEME.colors.gold,
  },
});

export default DailyScore;
