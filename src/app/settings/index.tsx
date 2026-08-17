import React, { useState } from 'react';
import { StyleSheet, View, Switch, Alert, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import ScreenWrapper from '../../components/ui/ScreenWrapper';
import Text from '../../components/ui/Text';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { THEME } from '../../constants/themes';
import { useApexStore } from '../../store/apexStore';
import { requestNotificationPermission } from '../../services/notificationService';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Constants from 'expo-constants';

const isExpoGo = Constants.appOwnership === 'expo';

export default function SettingsScreen() {
  const settings = useApexStore((state) => state.settings);
  const updateSettings = useApexStore((state) => state.updateSettings);
  const resetStore = useApexStore((state) => state.resetStore);

  // States to toggle inline time adjusters
  const [showMorningTime, setShowMorningTime] = useState(false);
  const [showSummaryTime, setShowSummaryTime] = useState(false);

  // Handler for Master Notification switch
  const handleToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermission();
      if (granted) {
        updateSettings({ notificationsEnabled: true });
      } else {
        Alert.alert(
          'PERMISSION REQUIRED',
          'APEX notifications require permissions. Please enable notifications in device settings.',
          [{ text: 'OK' }]
        );
        updateSettings({ notificationsEnabled: false });
      }
    } else {
      updateSettings({ notificationsEnabled: false });
    }
  };

  // Adjust time helper
  const adjustTime = (
    key: 'morningReminderTime' | 'dailySummaryTime',
    unit: 'hour' | 'minute',
    amount: number
  ) => {
    const current = settings[key] || '08:00';
    let [h, m] = current.split(':').map(Number);
    
    if (unit === 'hour') {
      h = (h + amount + 24) % 24;
    } else {
      m = (m + amount + 60) % 60;
    }
    
    const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    updateSettings({ [key]: timeStr });
  };

  return (
    <ScreenWrapper scrollable style={styles.container}>
      <View style={styles.header}>
        <Text variant="accent">SYSTEM UTILITIES</Text>
        <Text variant="title" style={styles.title}>SETTINGS</Text>
      </View>

      {/* FEEDBACK SECTION */}
      <Card style={styles.settingsSection}>
        <Text variant="subtitle" style={styles.sectionHeader}>Tactile Feedback</Text>
        
        <View style={styles.row}>
          <View>
            <Text variant="body">Audio Confirmation</Text>
            <Text variant="caption" style={styles.descText}>Play satisfying beep on habit complete</Text>
          </View>
          <Switch
            value={settings.soundEnabled}
            onValueChange={(val) => updateSettings({ soundEnabled: val })}
            trackColor={{ false: '#151515', true: THEME.colors.gold + '60' }}
            thumbColor={settings.soundEnabled ? THEME.colors.gold : '#555'}
          />
        </View>

        <View style={styles.row}>
          <View>
            <Text variant="body">Haptic Vibration</Text>
            <Text variant="caption" style={styles.descText}>Tactile vibration on interactions</Text>
          </View>
          <Switch
            value={settings.hapticsEnabled}
            onValueChange={(val) => updateSettings({ hapticsEnabled: val })}
            trackColor={{ false: '#151515', true: THEME.colors.gold + '60' }}
            thumbColor={settings.hapticsEnabled ? THEME.colors.gold : '#555'}
          />
        </View>
      </Card>

      {/* NOTIFICATIONS SECTION */}
      <Card style={styles.settingsSection}>
        <Text variant="subtitle" style={styles.sectionHeader}>Notification Protocols</Text>

        {isExpoGo && (
          <View style={styles.expoGoBanner}>
            <MaterialCommunityIcons name="alert-circle-outline" size={12} color={THEME.colors.gold} />
            <Text variant="caption" style={styles.expoGoBannerText}>
              Mocked in Expo Go. Use a development build for native scheduling.
            </Text>
          </View>
        )}
        
        <View style={styles.row}>
          <View>
            <Text variant="body">Master Alerts Switch</Text>
            <Text variant="caption" style={styles.descText}>Enable local reminders and summaries</Text>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: '#151515', true: THEME.colors.gold + '60' }}
            thumbColor={settings.notificationsEnabled ? THEME.colors.gold : '#555'}
          />
        </View>

        {settings.notificationsEnabled && (
          <View style={styles.subSettings}>
            {/* Morning Reminder */}
            <View style={styles.row}>
              <View>
                <Text variant="body">Morning Reminder</Text>
                <Text variant="caption" style={styles.descText}>Daily briefing at start of day</Text>
              </View>
              <View style={styles.actionsRight}>
                <TouchableOpacity 
                  activeOpacity={0.7} 
                  onPress={() => setShowMorningTime(!showMorningTime)}
                  style={styles.timeBadge}
                >
                  <Text style={styles.timeText}>{settings.morningReminderTime}</Text>
                </TouchableOpacity>
                <Switch
                  value={settings.morningReminderEnabled}
                  onValueChange={(val) => updateSettings({ morningReminderEnabled: val })}
                  trackColor={{ false: '#151515', true: THEME.colors.gold + '40' }}
                  thumbColor={settings.morningReminderEnabled ? THEME.colors.gold : '#555'}
                />
              </View>
            </View>

            {showMorningTime && settings.morningReminderEnabled && (
              <View style={styles.adjusterBox}>
                <Text variant="caption" style={styles.adjusterLabel}>ADJUST BRIEFING TIME</Text>
                <View style={styles.adjusterRow}>
                  <View style={styles.adjusterCol}>
                    <TouchableOpacity onPress={() => adjustTime('morningReminderTime', 'hour', 1)}>
                      <MaterialCommunityIcons name="chevron-up" size={18} color={THEME.colors.gold} />
                    </TouchableOpacity>
                    <Text style={styles.adjusterVal}>{settings.morningReminderTime.split(':')[0]}h</Text>
                    <TouchableOpacity onPress={() => adjustTime('morningReminderTime', 'hour', -1)}>
                      <MaterialCommunityIcons name="chevron-down" size={18} color={THEME.colors.gold} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.colon}>:</Text>
                  <View style={styles.adjusterCol}>
                    <TouchableOpacity onPress={() => adjustTime('morningReminderTime', 'minute', 5)}>
                      <MaterialCommunityIcons name="chevron-up" size={18} color={THEME.colors.gold} />
                    </TouchableOpacity>
                    <Text style={styles.adjusterVal}>{settings.morningReminderTime.split(':')[1]}m</Text>
                    <TouchableOpacity onPress={() => adjustTime('morningReminderTime', 'minute', -5)}>
                      <MaterialCommunityIcons name="chevron-down" size={18} color={THEME.colors.gold} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {/* Habit Reminders */}
            <View style={styles.row}>
              <View>
                <Text variant="body">Protocol Reminders</Text>
                <Text variant="caption" style={styles.descText}>Alerts for scheduled active habits</Text>
              </View>
              <Switch
                value={settings.habitRemindersEnabled}
                onValueChange={(val) => updateSettings({ habitRemindersEnabled: val })}
                trackColor={{ false: '#151515', true: THEME.colors.gold + '40' }}
                thumbColor={settings.habitRemindersEnabled ? THEME.colors.gold : '#555'}
              />
            </View>

            {/* Streak Warning */}
            <View style={styles.row}>
              <View>
                <Text variant="body">Streak Warnings</Text>
                <Text variant="caption" style={styles.descText}>Alert when streaks are at risk</Text>
              </View>
              <Switch
                value={settings.streakWarningsEnabled}
                onValueChange={(val) => updateSettings({ streakWarningsEnabled: val })}
                trackColor={{ false: '#151515', true: THEME.colors.gold + '40' }}
                thumbColor={settings.streakWarningsEnabled ? THEME.colors.gold : '#555'}
              />
            </View>

            {/* Daily Summary */}
            <View style={styles.row}>
              <View>
                <Text variant="body">Daily Score Summary</Text>
                <Text variant="caption" style={styles.descText}>Progress summary before midnight</Text>
              </View>
              <View style={styles.actionsRight}>
                <TouchableOpacity 
                  activeOpacity={0.7} 
                  onPress={() => setShowSummaryTime(!showSummaryTime)}
                  style={styles.timeBadge}
                >
                  <Text style={styles.timeText}>{settings.dailySummaryTime}</Text>
                </TouchableOpacity>
                <Switch
                  value={settings.dailySummaryEnabled}
                  onValueChange={(val) => updateSettings({ dailySummaryEnabled: val })}
                  trackColor={{ false: '#151515', true: THEME.colors.gold + '40' }}
                  thumbColor={settings.dailySummaryEnabled ? THEME.colors.gold : '#555'}
                />
              </View>
            </View>

            {showSummaryTime && settings.dailySummaryEnabled && (
              <View style={styles.adjusterBox}>
                <Text variant="caption" style={styles.adjusterLabel}>ADJUST SUMMARY TIME</Text>
                <View style={styles.adjusterRow}>
                  <View style={styles.adjusterCol}>
                    <TouchableOpacity onPress={() => adjustTime('dailySummaryTime', 'hour', 1)}>
                      <MaterialCommunityIcons name="chevron-up" size={18} color={THEME.colors.gold} />
                    </TouchableOpacity>
                    <Text style={styles.adjusterVal}>{settings.dailySummaryTime.split(':')[0]}h</Text>
                    <TouchableOpacity onPress={() => adjustTime('dailySummaryTime', 'hour', -1)}>
                      <MaterialCommunityIcons name="chevron-down" size={18} color={THEME.colors.gold} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.colon}>:</Text>
                  <View style={styles.adjusterCol}>
                    <TouchableOpacity onPress={() => adjustTime('dailySummaryTime', 'minute', 5)}>
                      <MaterialCommunityIcons name="chevron-up" size={18} color={THEME.colors.gold} />
                    </TouchableOpacity>
                    <Text style={styles.adjusterVal}>{settings.dailySummaryTime.split(':')[1]}m</Text>
                    <TouchableOpacity onPress={() => adjustTime('dailySummaryTime', 'minute', -5)}>
                      <MaterialCommunityIcons name="chevron-down" size={18} color={THEME.colors.gold} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </View>
        )}
      </Card>

      {/* DATABASE RESET SECTION */}
      <Card style={styles.settingsSection}>
        <Text variant="subtitle" style={styles.sectionHeader}>Local Storage</Text>
        <View style={styles.row}>
          <Text variant="body">Engine Storage</Text>
          <Text variant="body" style={styles.valueText}>SQLite Database</Text>
        </View>
        <Button
          title="RESET APEX LOCAL DOSSIER"
          onPress={() => {
            Alert.alert(
              'RESET PROTOCOLS',
              'Are you sure you want to delete all APEX local database records? This resets evaluation, levels, and habits.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Confirm Reset',
                  style: 'destructive',
                  onPress: () => {
                    resetStore().then(() => {
                      Alert.alert('Reset Complete', 'System state has been reset to defaults.');
                      router.push('/(tabs)');
                    });
                  },
                },
              ]
            );
          }}
          variant="secondary"
          style={styles.inlineButton}
        />
      </Card>

      <Button
        title="RETURN"
        onPress={() => router.back()}
        variant="primary"
        style={styles.returnBtn}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: THEME.spacing.xl,
  },
  header: {
    marginVertical: THEME.spacing.lg,
  },
  title: {
    marginTop: THEME.spacing.xs,
  },
  settingsSection: {
    paddingVertical: THEME.spacing.md,
    marginBottom: THEME.spacing.lg,
  },
  sectionHeader: {
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
    paddingBottom: THEME.spacing.sm,
    marginBottom: THEME.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: THEME.spacing.md,
  },
  descText: {
    fontSize: 10,
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  valueText: {
    color: THEME.colors.textAccent,
    fontWeight: THEME.typography.weights.semibold,
  },
  actionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.sm,
  },
  timeBadge: {
    backgroundColor: '#1E1408',
    borderColor: '#3D240E',
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    paddingHorizontal: THEME.spacing.sm,
    paddingVertical: 4,
  },
  timeText: {
    fontFamily: THEME.typography.fonts.mono,
    fontSize: 10,
    color: THEME.colors.gold,
    fontWeight: THEME.typography.weights.bold,
  },
  subSettings: {
    borderTopWidth: 1,
    borderTopColor: THEME.colors.borderTranslucent,
    marginTop: THEME.spacing.xs,
    paddingTop: THEME.spacing.xs,
  },
  adjusterBox: {
    backgroundColor: '#050505',
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: THEME.radius.xs,
    padding: THEME.spacing.md,
    alignItems: 'center',
    marginBottom: THEME.spacing.md,
  },
  adjusterLabel: {
    fontSize: 7,
    color: THEME.colors.textMuted,
    letterSpacing: THEME.typography.letterSpacing.wide,
    marginBottom: THEME.spacing.sm,
  },
  adjusterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.xl,
  },
  adjusterCol: {
    alignItems: 'center',
    width: 44,
  },
  adjusterVal: {
    fontFamily: THEME.typography.fonts.mono,
    color: THEME.colors.text,
    fontSize: 14,
    fontWeight: THEME.typography.weights.bold,
    marginVertical: 4,
  },
  colon: {
    fontSize: 16,
    color: THEME.colors.gold,
    fontWeight: THEME.typography.weights.heavy,
  },
  inlineButton: {
    marginVertical: THEME.spacing.sm,
    paddingVertical: THEME.spacing.sm,
  },
  returnBtn: {
    marginTop: THEME.spacing.lg,
    marginBottom: THEME.spacing.xxl,
  },
  expoGoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1408',
    borderColor: '#3D240E',
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    padding: THEME.spacing.sm,
    marginVertical: THEME.spacing.xs,
    gap: THEME.spacing.xs,
  },
  expoGoBannerText: {
    flex: 1,
    fontSize: 9,
    color: THEME.colors.gold,
  },
});
