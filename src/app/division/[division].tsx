import React, { useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import ScreenWrapper from '../../components/ui/ScreenWrapper';
import Text from '../../components/ui/Text';
import Card from '../../components/ui/Card';
import { useApexStore } from '../../store/apexStore';
import { THEME } from '../../constants/themes';
import { DIVISIONS } from '../../constants/divisions';
import { DivisionType } from '../../types/apex';
import { POINTS_PER_RATING_UNIT } from '../../utils/progression';
import { getTodayDateString } from '../../utils/dates';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const VALID_DIVISIONS: DivisionType[] = ['Physical', 'Social', 'Discipline', 'Mental', 'Intellect', 'Ambition'];

export default function DivisionDetailScreen() {
  const { division } = useLocalSearchParams();
  
  // Safe validation check of dynamic route parameter
  const divisionKey = VALID_DIVISIONS.find(
    (k) => k.toLowerCase() === (typeof division === 'string' ? division.toLowerCase() : '')
  );

  // If dynamic path parameter is invalid, redirect safely back to Analytics tab
  useEffect(() => {
    if (!divisionKey) {
      router.replace('/(tabs)/progress');
    }
  }, [divisionKey]);

  if (!divisionKey) return null;

  const profile = useApexStore((state) => state.profile);
  const habits = useApexStore((state) => state.habits);
  const dailyRecords = useApexStore((state) => state.dailyRecords);

  const divisionMeta = DIVISIONS[divisionKey];
  const rating = profile.divisionRatings[divisionKey] || 0;
  const progress = profile.divisionProgress[divisionKey] || 0;

  const todayStr = getTodayDateString();
  const todayRecord = dailyRecords[todayStr] || { divisionPoints: {} };
  const pointsToday = todayRecord.divisionPoints ? todayRecord.divisionPoints[divisionKey] || 0 : 0;

  // Filter habits contributing to this division
  const contributingHabits = habits.filter(
    (h) => h.active && h.pointContributions[divisionKey] > 0
  );

  // Fetch 7-day point history
  const historyData = [];
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    
    const record = dailyRecords[dateStr];
    const points = record ? record.divisionPoints[divisionKey] || 0 : 0;

    historyData.push({
      dateStr,
      dayNum: d.getDate(),
      dayLabel: daysOfWeek[d.getDay()],
      points,
    });
  }

  return (
    <ScreenWrapper scrollable style={styles.container}>
      {/* Dynamic Navigation Header */}
      <View style={styles.navHeader}>
        <TouchableOpacity activeOpacity={0.8} onPress={() => router.back()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={THEME.colors.text} />
        </TouchableOpacity>
        <Text variant="accent" style={{ color: divisionMeta.color }}>
          {divisionKey.toUpperCase()} DIVISION
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Core Chassis Dial card */}
      <Card style={styles.chassisCard}>
        <View style={styles.chassisRow}>
          <View style={[styles.iconBox, { backgroundColor: divisionMeta.color + '10' }]}>
            <MaterialCommunityIcons name={divisionMeta.icon as any} size={28} color={divisionMeta.color} />
          </View>
          
          <View style={styles.ratingDetails}>
            <Text variant="display" style={[styles.ratingNumber, { color: divisionMeta.color }]}>
              {rating}
            </Text>
            <Text variant="caption" style={styles.ratingLabel}>CURRENT RATING</Text>
          </View>

          <View style={styles.todayDetails}>
            <Text variant="title" style={[styles.pointsVal, { color: pointsToday > 0 ? divisionMeta.color : THEME.colors.textMuted }]}>
              +{pointsToday}
            </Text>
            <Text variant="caption" style={styles.todayLabel}>TODAY</Text>
          </View>
        </View>

        {/* Progress bar toward next point increase */}
        <View style={styles.progressSection}>
          <View style={styles.progressTextRow}>
            <Text variant="caption" style={styles.progressLabel}>PROGRESSION UNIT</Text>
            <Text variant="caption" style={styles.progressValText}>
              {progress} / {POINTS_PER_RATING_UNIT} PTS
            </Text>
          </View>
          <View style={styles.barBg}>
            <View style={[styles.barFill, { width: `${(progress / POINTS_PER_RATING_UNIT) * 100}%`, backgroundColor: divisionMeta.color }]} />
          </View>
        </View>
      </Card>

      {/* Contributing Protocols */}
      <Text variant="caption" style={styles.sectionHeader}>CONTRIBUTING PROTOCOLS</Text>
      {contributingHabits.length > 0 ? (
        <View style={styles.habitsList}>
          {contributingHabits.map((habit) => {
            const pointsAllocated = habit.pointContributions[divisionKey];
            return (
              <Card key={habit.id} style={styles.habitCard}>
                <View style={styles.habitRow}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.habitTitleRow}>
                      <Text variant="subtitle" style={styles.habitName}>{habit.name}</Text>
                      {habit.currentStreak > 0 && (
                        <View style={styles.streakBadge}>
                          <Text style={styles.streakText}>🔥 {habit.currentStreak}</Text>
                        </View>
                      )}
                    </View>
                    <Text variant="body" style={styles.habitDesc} numberOfLines={1}>
                      {habit.description}
                    </Text>
                  </View>
                  
                  <View style={[styles.habitPoints, { borderColor: divisionMeta.color + '30' }]}>
                    <Text style={[styles.habitPointsText, { color: divisionMeta.color }]}>
                      +{pointsAllocated}
                    </Text>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      ) : (
        <Card style={styles.emptyCard}>
          <Text variant="subtitle" style={styles.emptyTitle}>No Contributing Habits</Text>
          <Text variant="body" style={styles.emptyBody}>
            Deploy new protocols from the Deploy tab and map point configurations to this division.
          </Text>
        </Card>
      )}

      {/* Historical Point ledger graph representation */}
      <Text variant="caption" style={styles.sectionHeader}>7-DAY POINT LEDGER</Text>
      <Card style={styles.historyCard}>
        <View style={styles.historyRow}>
          {historyData.map((h) => (
            <View key={h.dateStr} style={styles.historyCol}>
              <Text variant="caption" style={styles.historyLabel}>{h.dayLabel.substring(0, 1)}</Text>
              
              <View style={styles.barGraphArea}>
                {h.points > 0 && (
                  <View 
                    style={[
                      styles.graphBarFill, 
                      { 
                        height: `${Math.min(100, (h.points / 10) * 100)}%` as any, 
                        backgroundColor: divisionMeta.color 
                      }
                    ]} 
                  />
                )}
              </View>
              
              <Text variant="caption" style={[styles.historyValText, h.points > 0 && { color: divisionMeta.color }]}>
                +{h.points}
              </Text>
            </View>
          ))}
        </View>
      </Card>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: THEME.spacing.sm,
  },
  navHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: THEME.spacing.md,
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: THEME.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.borderTranslucent,
  },
  headerSpacer: {
    width: 32,
  },
  chassisCard: {
    padding: THEME.spacing.lg,
    marginVertical: THEME.spacing.xs,
  },
  chassisRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: THEME.radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingDetails: {
    alignItems: 'center',
    flex: 1,
  },
  ratingNumber: {
    fontSize: 32,
    lineHeight: 36,
    fontFamily: THEME.typography.fonts.mono,
    fontWeight: THEME.typography.weights.heavy,
  },
  ratingLabel: {
    fontSize: 7,
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  todayDetails: {
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: THEME.radius.xs,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 6,
    backgroundColor: '#030303',
  },
  pointsVal: {
    fontSize: 16,
    fontFamily: THEME.typography.fonts.mono,
  },
  todayLabel: {
    fontSize: 7,
    color: THEME.colors.textMuted,
  },
  progressSection: {
    marginTop: THEME.spacing.lg,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 8,
    color: THEME.colors.textMuted,
  },
  progressValText: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    fontFamily: THEME.typography.fonts.mono,
  },
  barBg: {
    height: 2,
    backgroundColor: THEME.colors.border,
    borderRadius: THEME.radius.full,
  },
  barFill: {
    height: '100%',
    borderRadius: THEME.radius.full,
  },
  sectionHeader: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    marginTop: THEME.spacing.lg,
    marginBottom: THEME.spacing.sm,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  habitsList: {
    gap: THEME.spacing.xs,
  },
  habitCard: {
    padding: THEME.spacing.md,
    marginVertical: 0,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  habitTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  habitName: {
    fontSize: 14,
    marginRight: THEME.spacing.sm,
  },
  streakBadge: {
    backgroundColor: '#1E1408',
    borderColor: '#3D240E',
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  streakText: {
    fontFamily: THEME.typography.fonts.mono,
    fontSize: 8,
    color: '#FF9F1C',
    fontWeight: THEME.typography.weights.heavy,
  },
  habitDesc: {
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  habitPoints: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
  },
  habitPointsText: {
    fontSize: 10,
    fontFamily: THEME.typography.fonts.mono,
    fontWeight: THEME.typography.weights.bold,
  },
  emptyCard: {
    padding: THEME.spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 13,
    color: THEME.colors.text,
    marginBottom: 4,
  },
  emptyBody: {
    fontSize: 11,
    textAlign: 'center',
    color: THEME.colors.textSecondary,
    lineHeight: 16,
  },
  historyCard: {
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.xl,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  historyCol: {
    alignItems: 'center',
    flex: 1,
  },
  historyLabel: {
    fontSize: 8,
    color: THEME.colors.textMuted,
    marginBottom: 6,
  },
  barGraphArea: {
    height: 50,
    width: 6,
    backgroundColor: '#0a0a0a',
    borderRadius: THEME.radius.full,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    marginBottom: 6,
  },
  graphBarFill: {
    width: '100%',
    borderRadius: THEME.radius.full,
  },
  historyValText: {
    fontSize: 8,
    color: THEME.colors.textMuted,
    fontFamily: THEME.typography.fonts.mono,
  },
});
