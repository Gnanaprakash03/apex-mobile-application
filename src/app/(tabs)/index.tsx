import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import ScreenWrapper from '../../components/ui/ScreenWrapper';
import Text from '../../components/ui/Text';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import HabitCard from '../../components/habits/HabitCard';
import EvolutionDisplay from '../../components/progression/EvolutionDisplay';
import OvrRing from '../../components/progression/OvrRing';
import XpProgress from '../../components/progression/XpProgress';
import WeekSelector from '../../components/home/WeekSelector';
import DailyScore from '../../components/home/DailyScore';
import { useApexStore } from '../../store/apexStore';
import { THEME } from '../../constants/themes';
import { getTodayDateString, formatDisplayDate, isHabitScheduledForDate } from '../../utils/dates';
import { getEvolutionStage } from '../../utils/progression';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export default function HomeScreen() {
  const profile = useApexStore((state) => state.profile);
  const habits = useApexStore((state) => state.habits);
  const dailyRecords = useApexStore((state) => state.dailyRecords);
  
  const completeHabit = useApexStore((state) => state.completeHabit);
  const undoHabitCompletion = useApexStore((state) => state.undoHabitCompletion);

  const todayStr = getTodayDateString();
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);

  const todayRecord = dailyRecords[selectedDateStr] || {
    date: selectedDateStr,
    dailyScore: 0,
    completedHabitIds: [],
    totalHabitIds: [],
    divisionPoints: { Physical: 0, Social: 0, Discipline: 0, Mental: 0, Intellect: 0, Ambition: 0 },
  };

  // Onboarding System Gate
  if (!profile.hasCompletedEvaluation) {
    return (
      <ScreenWrapper style={styles.gateContainer}>
        <View style={styles.gateContent}>
          <View style={styles.logoCircle}>
            <MaterialCommunityIcons name="triangle" size={50} color={THEME.colors.gold} />
          </View>
          
          <Text variant="accent" style={styles.gateSubtitle}>SYSTEM PROTOCOL</Text>
          <Text variant="title" style={styles.gateTitle}>APEX COLD START</Text>
          
          <Text variant="body" style={styles.gateDescription}>
            APEX measures, tracks, and triggers human progression across six core dimensions: Physical, Social, Discipline, Mental, Intellect, and Ambition.
            {"\n\n"}
            Perform a cold-start assessment to calibrate the tracking engine and establish your baseline Overall Rating (OVR).
          </Text>

          <Button
            title="INITIALIZE APEX RATING"
            onPress={() => router.push('/evaluation')}
            variant="primary"
            style={styles.gateButton}
          />
        </View>
      </ScreenWrapper>
    );
  }

  // Filter active habits scheduled for selected date
  const todayHabits = habits.filter(
    (h) => h.active && isHabitScheduledForDate(h.schedule, selectedDateStr)
  );

  const completedIds = todayRecord.completedHabitIds || [];
  const isFuture = selectedDateStr > todayStr;
  const stage = getEvolutionStage(profile.level);

  return (
    <ScreenWrapper scrollable style={styles.container}>
      {/* Editorial Title & Date Banner */}
      <View style={styles.header}>
        <Text variant="accent" style={styles.headerLabel}>APEX SYSTEM</Text>
        <Text variant="title" style={styles.headerTitle}>OPERATOR CORE</Text>
      </View>

      {/* 1. Evolution Core display (pulses & rotates) */}
      <EvolutionDisplay stage={stage} />

      {/* 2. Concentric Ovr Indicator */}
      <View style={styles.ovrSection}>
        <OvrRing ovr={profile.ovr} />
      </View>

      {/* 3. XP Progression Progress bar */}
      <XpProgress 
        xp={profile.xp} 
        ovr={profile.ovr} 
        level={profile.level} 
        todayScore={selectedDateStr === todayStr ? todayRecord.dailyScore : 0} 
      />

      {/* 4. Calendar Week Selector */}
      <WeekSelector 
        selectedDateStr={selectedDateStr} 
        onSelectDate={setSelectedDateStr} 
      />

      {/* Selected date readout */}
      <View style={styles.dateReadout}>
        <Text variant="accent" style={styles.readoutLabel}>
          {selectedDateStr === todayStr ? 'TODAY' : isFuture ? 'FUTURE LOG' : 'HISTORICAL RECORDS'}
        </Text>
        <Text variant="subtitle" style={styles.readoutValue}>
          {formatDisplayDate(selectedDateStr).toUpperCase()}
        </Text>
      </View>

      {/* 5. Today's missions (habit cards) */}
      <View style={styles.sectionHeader}>
        <Text variant="caption" style={styles.sectionTitle}>MISSIONS</Text>
        <Text variant="caption" style={styles.countText}>
          {completedIds.length} / {todayHabits.length} COMPLETED
        </Text>
      </View>

      {todayHabits.length > 0 ? (
        <View style={styles.habitsList}>
          {todayHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              completed={completedIds.includes(habit.id)}
              onComplete={isFuture ? undefined : () => completeHabit(habit.id, selectedDateStr)}
              onUndo={isFuture ? undefined : () => undoHabitCompletion(habit.id, selectedDateStr)}
            />
          ))}
        </View>
      ) : (
        <Card style={styles.emptyCard}>
          <MaterialCommunityIcons name="shield-off-outline" size={32} color={THEME.colors.textMuted} />
          <Text variant="subtitle" style={styles.emptyTitle}>YOUR APEX STARTS HERE</Text>
          <Text variant="body" style={styles.emptyBody}>
            No missions scheduled for today. Create your own habit protocols.
          </Text>
          <Button
            title="CREATE HABIT PROTOCOL"
            onPress={() => router.push('/add')}
            variant="secondary"
            style={styles.emptyBtn}
          />
        </Card>
      )}

      {/* 6. Daily Score Meter */}
      <DailyScore 
        dailyScore={todayRecord.dailyScore} 
        completedCount={completedIds.length} 
        totalCount={todayHabits.length} 
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: THEME.spacing.sm,
  },
  header: {
    marginVertical: THEME.spacing.sm,
  },
  headerLabel: {
    fontSize: 8,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  headerTitle: {
    marginTop: 2,
    fontSize: 20,
    letterSpacing: THEME.typography.letterSpacing.normal,
  },
  ovrSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: THEME.spacing.xs,
  },
  dateReadout: {
    marginVertical: THEME.spacing.xs,
    paddingHorizontal: THEME.spacing.xs,
  },
  readoutLabel: {
    fontSize: 8,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  readoutValue: {
    fontSize: 13,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: THEME.spacing.md,
    marginBottom: THEME.spacing.xs,
    paddingHorizontal: THEME.spacing.xs,
  },
  sectionTitle: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  countText: {
    fontSize: 8,
    color: THEME.colors.textMuted,
  },
  habitsList: {
    gap: THEME.spacing.xs,
    marginBottom: THEME.spacing.sm,
  },
  emptyCard: {
    alignItems: 'center',
    padding: THEME.spacing.xl,
    marginVertical: THEME.spacing.xs,
  },
  emptyTitle: {
    fontSize: 14,
    marginTop: THEME.spacing.sm,
    marginBottom: THEME.spacing.xs,
    color: THEME.colors.text,
  },
  emptyBody: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    color: THEME.colors.textSecondary,
    marginBottom: THEME.spacing.md,
  },
  emptyBtn: {
    width: '100%',
    marginVertical: 0,
  },
  gateContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: THEME.spacing.lg,
  },
  gateContent: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: THEME.radius.full,
    borderWidth: 1,
    borderColor: THEME.colors.borderMetallic,
    backgroundColor: THEME.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: THEME.spacing.xl,
    shadowColor: THEME.colors.gold,
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  gateTitle: {
    fontSize: 26,
    fontWeight: THEME.typography.weights.heavy,
    marginBottom: THEME.spacing.lg,
    textAlign: 'center',
  },
  gateSubtitle: {
    marginBottom: THEME.spacing.xs,
  },
  gateDescription: {
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: THEME.spacing.xxl,
    paddingHorizontal: THEME.spacing.sm,
  },
  gateButton: {
    width: '100%',
    shadowColor: THEME.colors.gold,
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
});
