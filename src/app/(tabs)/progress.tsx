import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { router } from 'expo-router';
import ScreenWrapper from '../../components/ui/ScreenWrapper';
import Text from '../../components/ui/Text';
import Card from '../../components/ui/Card';
import DivisionRadar from '../../components/divisions/DivisionRadar';
import DivisionCard from '../../components/divisions/DivisionCard';
import { useApexStore } from '../../store/apexStore';
import { THEME } from '../../constants/themes';
import { DIVISION_LIST } from '../../constants/divisions';
import { getTodayDateString } from '../../utils/dates';

export default function ProgressScreen() {
  const profile = useApexStore((state) => state.profile);
  const dailyRecords = useApexStore((state) => state.dailyRecords);

  const todayStr = getTodayDateString();
  const todayRecord = dailyRecords[todayStr] || {
    divisionPoints: { Physical: 0, Social: 0, Discipline: 0, Mental: 0, Intellect: 0, Ambition: 0 },
  };

  const handlePressDivision = (divisionKey: string) => {
    router.push(`/division/${divisionKey}` as any);
  };

  return (
    <ScreenWrapper scrollable style={styles.container}>
      {/* Title Header */}
      <View style={styles.header}>
        <Text variant="accent">ANALYTICS ENGINE</Text>
        <Text variant="title" style={styles.title}>PROGRESSION</Text>
      </View>

      {/* Global OVR HUD Header */}
      <Card accent style={styles.ovrHeaderCard}>
        <View style={styles.ovrRow}>
          <View>
            <Text variant="accent" style={styles.levelLabel}>OPERATOR PROTOCOLS</Text>
            <Text variant="title" style={styles.evolutionName}>LEVEL {profile.level} · AWAKENED</Text>
          </View>
          <View style={styles.ovrBadge}>
            <Text variant="display" style={styles.ovrText}>{profile.ovr}</Text>
            <Text variant="caption" style={styles.ovrLabel}>OVR</Text>
          </View>
        </View>
      </Card>

      {/* Dynamic SVG Skill Radar Visualizer */}
      <DivisionRadar ratings={profile.divisionRatings} />

      {/* Divisions Section list */}
      <Text variant="caption" style={styles.sectionHeader}>DIVISIONS ATTRIBUTES</Text>
      
      <View style={styles.divisionsList}>
        {DIVISION_LIST.map((division) => {
          const rating = profile.divisionRatings[division.key] || 0;
          const progress = profile.divisionProgress[division.key] || 0;
          const pointsToday = todayRecord.divisionPoints[division.key] || 0;

          return (
            <DivisionCard
              key={division.key}
              divisionKey={division.key}
              rating={rating}
              progress={progress}
              pointsToday={pointsToday}
              onPress={() => handlePressDivision(division.key)}
            />
          );
        })}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: THEME.spacing.md,
  },
  header: {
    marginVertical: THEME.spacing.md,
  },
  title: {
    marginTop: 2,
    fontSize: 22,
    letterSpacing: THEME.typography.letterSpacing.normal,
  },
  ovrHeaderCard: {
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.sm,
  },
  ovrRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelLabel: {
    fontSize: 8,
    color: THEME.colors.textMuted,
  },
  evolutionName: {
    fontSize: 14,
    marginTop: 2,
  },
  ovrBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.gold + '40',
    borderRadius: THEME.radius.xs,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 4,
    backgroundColor: '#030303',
  },
  ovrText: {
    fontSize: 20,
    color: THEME.colors.gold,
    fontWeight: THEME.typography.weights.heavy,
    fontFamily: THEME.typography.fonts.mono,
  },
  ovrLabel: {
    fontSize: 7,
    color: THEME.colors.textMuted,
    marginTop: -2,
  },
  sectionHeader: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    marginTop: THEME.spacing.md,
    marginBottom: THEME.spacing.sm,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  divisionsList: {
    gap: THEME.spacing.xs,
    paddingBottom: THEME.spacing.xxl,
  },
});
