import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import ScreenWrapper from '../../components/ui/ScreenWrapper';
import Text from '../../components/ui/Text';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useApexStore } from '../../store/apexStore';
import { THEME } from '../../constants/themes';
import { DIVISION_LIST } from '../../constants/divisions';
import { getTodayDateString } from '../../utils/dates';
import { getEvolutionStage } from '../../utils/progression';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export default function ProfileScreen() {
  const profile = useApexStore((state) => state.profile);
  const dailyRecords = useApexStore((state) => state.dailyRecords);
  
  const todayStr = getTodayDateString();
  const todayRecord = dailyRecords[todayStr] || {
    divisionPoints: { Physical: 0, Social: 0, Discipline: 0, Mental: 0, Intellect: 0, Ambition: 0 },
  };

  const stage = getEvolutionStage(profile.level);

  return (
    <ScreenWrapper scrollable style={styles.container}>
      <View style={styles.header}>
        <Text variant="accent">OPERATOR DOSSIER</Text>
        <Text variant="title" style={styles.title}>PROFILE</Text>
      </View>

      {/* Operator Metadata */}
      <Card accent style={styles.profileCard}>
        <View style={styles.avatarPlaceholder}>
          <MaterialCommunityIcons name="shield-outline" size={40} color={THEME.colors.gold} />
        </View>
        <Text variant="title" style={styles.username}>{profile.name}</Text>
        <Text variant="caption" style={styles.stageLabel}>
          LEVEL {profile.level} · {stage.name.toUpperCase()}
        </Text>
      </Card>

      {/* Core Profile Metrics */}
      <Card style={styles.statsCard}>
        <View style={styles.statRow}>
          <Text variant="body">XP</Text>
          <Text variant="subtitle" style={styles.statValText}>{profile.xp}</Text>
        </View>
        <View style={styles.statRow}>
          <Text variant="body">Overall Streak</Text>
          <Text variant="subtitle" style={styles.statValText}>{profile.streak} Days</Text>
        </View>
        <View style={styles.statRow}>
          <Text variant="body">Global Rating (OVR)</Text>
          <Text variant="subtitle" style={{ color: THEME.colors.gold, fontFamily: THEME.typography.fonts.mono }}>
            {profile.ovr}
          </Text>
        </View>
      </Card>

      {/* Division Dossiers List */}
      <Text variant="caption" style={styles.sectionHeader}>DIVISION ATTRIBUTES</Text>

      <View style={styles.divList}>
        {DIVISION_LIST.map((division) => {
          const rating = profile.divisionRatings[division.key];
          const progress = profile.divisionProgress[division.key] || 0;
          const pointsToday = todayRecord.divisionPoints[division.key] || 0;

          return (
            <Card key={division.key} style={styles.divCard}>
              <View style={styles.divTop}>
                <View style={styles.divLeft}>
                  <View style={[styles.iconBox, { backgroundColor: division.color + '0C' }]}>
                    <MaterialCommunityIcons name={division.icon as any} size={18} color={division.color} />
                  </View>
                  <Text variant="subtitle" style={styles.divName}>{division.name}</Text>
                </View>
                <View style={styles.divRight}>
                  <Text variant="subtitle" style={[styles.ratingVal, { color: division.color }]}>{rating}</Text>
                  {pointsToday > 0 && (
                    <Text variant="caption" style={[styles.pointsToday, { color: division.color }]}>
                      +{pointsToday} TODAY
                    </Text>
                  )}
                </View>
              </View>

              {/* Progress Toward Next Rating Point Bar */}
              <View style={styles.progressRow}>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${(progress / 20) * 100}%`, backgroundColor: division.color }]} />
                </View>
                <Text variant="caption" style={styles.progressFraction}>
                  {progress}/20 PTS
                </Text>
              </View>
            </Card>
          );
        })}
      </View>

      <Button
        title="SYSTEM SETTINGS"
        onPress={() => router.push('/settings')}
        variant="secondary"
        style={styles.settingsBtn}
      />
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
  profileCard: {
    alignItems: 'center',
    paddingVertical: THEME.spacing.xl,
  },
  avatarPlaceholder: {
    width: 76,
    height: 76,
    borderRadius: THEME.radius.full,
    borderWidth: 1,
    borderColor: THEME.colors.borderMetallic,
    backgroundColor: '#030303',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: THEME.spacing.md,
  },
  username: {
    marginBottom: 2,
    fontSize: 18,
  },
  stageLabel: {
    fontSize: 9,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  statsCard: {
    paddingVertical: THEME.spacing.sm,
    marginVertical: THEME.spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: THEME.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  statValText: {
    fontFamily: THEME.typography.fonts.mono,
  },
  sectionHeader: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    marginTop: THEME.spacing.md,
    marginBottom: THEME.spacing.sm,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  divList: {
    gap: THEME.spacing.xs,
  },
  divCard: {
    padding: THEME.spacing.md,
    marginVertical: 0,
  },
  divTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  divLeft: {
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
  divName: {
    fontSize: 14,
  },
  divRight: {
    alignItems: 'flex-end',
  },
  ratingVal: {
    fontSize: 16,
    fontWeight: THEME.typography.weights.heavy,
    fontFamily: THEME.typography.fonts.mono,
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
  },
  settingsBtn: {
    marginTop: THEME.spacing.xl,
    marginBottom: THEME.spacing.xxl,
    width: '100%',
  },
});
