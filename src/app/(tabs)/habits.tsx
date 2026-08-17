import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TextInput, TouchableOpacity, Modal, Alert } from 'react-native';
import { router } from 'expo-router';
import ScreenWrapper from '../../components/ui/ScreenWrapper';
import Text from '../../components/ui/Text';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import HabitCard from '../../components/habits/HabitCard';
import { useApexStore } from '../../store/apexStore';
import { THEME } from '../../constants/themes';
import { DIVISION_LIST, DIVISIONS } from '../../constants/divisions';
import { Habit } from '../../types/habits';
import { DivisionType } from '../../types/apex';
import { getTodayDateString } from '../../utils/dates';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HabitsScreen() {
  const habits = useApexStore((state) => state.habits);
  const dailyRecords = useApexStore((state) => state.dailyRecords);
  
  const updateHabit = useApexStore((state) => state.updateHabit);
  const removeHabit = useApexStore((state) => state.removeHabit);
  const completeHabit = useApexStore((state) => state.completeHabit);
  const undoHabitCompletion = useApexStore((state) => state.undoHabitCompletion);

  const todayStr = getTodayDateString();
  const todayRecord = dailyRecords[todayStr] || { completedHabitIds: [] };
  const completedIds = todayRecord.completedHabitIds;

  // Edit Modal State
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState<DivisionType>('Discipline');
  const [editAllocations, setEditAllocations] = useState<Record<DivisionType, number>>({} as any);
  const [editSchedule, setEditSchedule] = useState<string[]>([]);

  // Filter out deactivated/soft-deleted habits
  const activeHabits = habits.filter((h) => h.active);

  const handleOpenEdit = (habit: Habit) => {
    setSelectedHabit(habit);
    setEditName(habit.name);
    setEditDesc(habit.description);
    setEditCategory(habit.category);
    setEditAllocations({ ...habit.pointContributions });
    setEditSchedule([...habit.schedule]);
    setModalVisible(true);
  };

  const handleToggleDivision = (divKey: DivisionType) => {
    setEditAllocations(prev => {
      const currentVal = prev[divKey];
      return {
        ...prev,
        [divKey]: currentVal > 0 ? 0 : 1,
      };
    });
  };

  const handleIncrementPoints = (divKey: DivisionType, inc: number) => {
    setEditAllocations(prev => {
      const currentVal = prev[divKey];
      if (currentVal === 0 && inc < 0) return prev;
      const newVal = Math.min(5, Math.max(currentVal === 0 ? 1 : 0, currentVal + inc));
      return {
        ...prev,
        [divKey]: newVal,
      };
    });
  };

  const handleToggleDay = (day: string) => {
    setEditSchedule(prev => {
      if (prev.includes('daily')) {
        return [day];
      }
      const next = prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day];
      return next.length === 0 || next.length === 7 ? ['daily'] : next;
    });
  };

  const handleSetDaily = () => {
    setEditSchedule(['daily']);
  };

  const handleUpdate = () => {
    if (!selectedHabit) return;

    if (!editName.trim()) {
      Alert.alert('Calibrations Error', 'Protocol name must be defined.');
      return;
    }

    const activeDivisions = Object.entries(editAllocations).filter(([_, points]) => points > 0);
    if (activeDivisions.length === 0) {
      Alert.alert('Calibrations Error', 'Protocol must allocate points to at least one division.');
      return;
    }

    const totalPoints = activeDivisions.reduce((sum, [_, pts]) => sum + pts, 0);

    updateHabit(selectedHabit.id, {
      name: editName.trim(),
      description: editDesc.trim(),
      category: editCategory,
      pointContributions: editAllocations,
      schedule: editSchedule,
      weight: Math.max(1, totalPoints),
    });

    setModalVisible(false);
    setSelectedHabit(null);
    Alert.alert('Protocol Restructured', 'Calibrations have been applied.');
  };

  const handleDelete = () => {
    if (!selectedHabit) return;

    Alert.alert(
      'Deactivate Protocol',
      'Are you sure you want to deactivate this habit? It will remove it from active logs.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: 'destructive',
          onPress: () => {
            removeHabit(selectedHabit.id);
            setModalVisible(false);
            setSelectedHabit(null);
          },
        },
      ]
    );
  };

  return (
    <ScreenWrapper scrollable style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text variant="accent">MANAGEMENT PROTOCOL</Text>
          <Text variant="title" style={styles.title}>HABIT DIRECTORY</Text>
        </View>
        
        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={() => router.push('/add')}
          style={styles.addBtn}
        >
          <MaterialCommunityIcons name="plus" size={20} color="#000000" />
        </TouchableOpacity>
      </View>

      <Text variant="caption" style={styles.sectionHeader}>ALL ACTIVE PROTOCOLS</Text>

      {activeHabits.length > 0 ? (
        <View style={styles.list}>
          {activeHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              completed={completedIds.includes(habit.id)}
              onComplete={() => completeHabit(habit.id, todayStr)}
              onUndo={() => undoHabitCompletion(habit.id, todayStr)}
              onEdit={() => handleOpenEdit(habit)}
            />
          ))}
        </View>
      ) : (
        <Card style={styles.emptyCard}>
          <MaterialCommunityIcons name="playlist-remove" size={32} color={THEME.colors.textMuted} />
          <Text variant="subtitle" style={styles.emptyTitle}>Directory Empty</Text>
          <Text variant="body" style={styles.emptyBody}>
            De-active states mapped. Deployed protocols will list here. Select the '+' button at the top to build a protocol.
          </Text>
        </Card>
      )}

      {/* Inline Edit Modal Sheet */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text variant="subtitle">EDIT PROTOCOL</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={20} color={THEME.colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalScroll}>
              <Text variant="caption" style={styles.modalInputLabel}>PROTOCOL NAME</Text>
              <TextInput
                value={editName}
                onChangeText={setEditName}
                style={styles.modalInput}
              />

              <Text variant="caption" style={styles.modalInputLabel}>DOCUMENTATION (DESCRIPTION)</Text>
              <TextInput
                value={editDesc}
                onChangeText={setEditDesc}
                multiline
                numberOfLines={2}
                style={[styles.modalInput, styles.modalTextArea]}
              />

              <Text variant="caption" style={styles.modalSectionLabel}>PRIMARY DIVISION</Text>
              <View style={styles.categoryGrid}>
                {DIVISION_LIST.map((division) => {
                  const isSelected = editCategory === division.key;
                  return (
                    <TouchableOpacity
                      key={division.key}
                      activeOpacity={0.8}
                      onPress={() => setEditCategory(division.key)}
                      style={[
                        styles.categoryButton,
                        { borderColor: isSelected ? division.color : THEME.colors.border },
                        isSelected && { backgroundColor: division.color + '0C' }
                      ]}
                    >
                      <Text variant="caption" style={[styles.categoryText, isSelected && { color: division.color }]}>
                        {division.name.substring(0, 3)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text variant="caption" style={styles.modalSectionLabel}>DIVISION POINTS ALLOCATION</Text>
              <View style={styles.allocCard}>
                {DIVISION_LIST.map((division) => {
                  const points = editAllocations[division.key] || 0;
                  const isSelected = points > 0;
                  return (
                    <View key={division.key} style={styles.allocRow}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => handleToggleDivision(division.key)}
                        style={styles.allocLeft}
                      >
                        <MaterialCommunityIcons
                          name={isSelected ? 'checkbox-marked' : 'checkbox-blank-outline'}
                          size={18}
                          color={isSelected ? division.color : THEME.colors.textMuted}
                        />
                        <Text style={[styles.allocNameText, isSelected && { color: THEME.colors.text }]}>
                          {division.name}
                        </Text>
                      </TouchableOpacity>

                      {isSelected && (
                        <View style={styles.pointsSelector}>
                          <TouchableOpacity onPress={() => handleIncrementPoints(division.key, -1)} style={styles.pointsBtn}>
                            <MaterialCommunityIcons name="minus" size={12} color={THEME.colors.text} />
                          </TouchableOpacity>
                          <Text style={[styles.pointsVal, { color: division.color }]}>+{points}</Text>
                          <TouchableOpacity onPress={() => handleIncrementPoints(division.key, 1)} style={styles.pointsBtn}>
                            <MaterialCommunityIcons name="plus" size={12} color={THEME.colors.text} />
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>

              <Text variant="caption" style={styles.modalSectionLabel}>SCHEDULE</Text>
              <View style={styles.scheduleRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleSetDaily}
                  style={[
                    styles.dailyBtn,
                    editSchedule.includes('daily') && styles.dailyBtnActive
                  ]}
                >
                  <Text variant="caption" style={editSchedule.includes('daily') && { color: '#000000' }}>DAILY</Text>
                </TouchableOpacity>

                <View style={styles.weekdaysContainer}>
                  {WEEKDAYS.map((day) => {
                    const isSelected = !editSchedule.includes('daily') && editSchedule.includes(day);
                    return (
                      <TouchableOpacity
                        key={day}
                        activeOpacity={0.8}
                        onPress={() => handleToggleDay(day)}
                        style={[
                          styles.dayCircle,
                          isSelected && styles.dayCircleActive
                        ]}
                      >
                        <Text style={[styles.dayCircleText, isSelected && { color: '#000000' }]}>
                          {day.substring(0, 1)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="UPDATE PROTOCOL"
                onPress={handleUpdate}
                variant="primary"
                style={styles.modalBtn}
              />
              <Button
                title="DEACTIVATE"
                onPress={handleDelete}
                variant="secondary"
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: THEME.spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: THEME.spacing.md,
  },
  title: {
    marginTop: 2,
    fontSize: 22,
    letterSpacing: THEME.typography.letterSpacing.normal,
  },
  addBtn: {
    backgroundColor: THEME.colors.gold,
    width: 36,
    height: 36,
    borderRadius: THEME.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME.colors.gold,
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 4,
  },
  sectionHeader: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    marginBottom: THEME.spacing.sm,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  list: {
    gap: THEME.spacing.xs,
    paddingBottom: THEME.spacing.xxl,
  },
  emptyCard: {
    alignItems: 'center',
    padding: THEME.spacing.xl,
    marginTop: THEME.spacing.xs,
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
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#050505',
    borderTopLeftRadius: THEME.radius.md,
    borderTopRightRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: THEME.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  modalScroll: {
    paddingVertical: THEME.spacing.md,
    paddingBottom: THEME.spacing.xxl,
  },
  modalInputLabel: {
    fontSize: 8,
    color: THEME.colors.textMuted,
    marginBottom: THEME.spacing.xs,
  },
  modalInput: {
    backgroundColor: '#000000',
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: THEME.spacing.sm,
    color: THEME.colors.text,
    fontSize: 13,
    marginBottom: THEME.spacing.md,
  },
  modalTextArea: {
    minHeight: 50,
    textAlignVertical: 'top',
  },
  modalSectionLabel: {
    fontSize: 8,
    color: THEME.colors.textMuted,
    marginTop: THEME.spacing.sm,
    marginBottom: THEME.spacing.sm,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: THEME.spacing.xs,
    marginBottom: THEME.spacing.md,
  },
  categoryButton: {
    flex: 1,
    minWidth: '28%',
    alignItems: 'center',
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    backgroundColor: THEME.colors.surface,
  },
  categoryText: {
    fontSize: 8,
  },
  allocCard: {
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: THEME.radius.sm,
    paddingHorizontal: THEME.spacing.md,
    backgroundColor: THEME.colors.surface,
    marginBottom: THEME.spacing.md,
  },
  allocRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: THEME.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.borderTranslucent,
  },
  allocLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  allocNameText: {
    marginLeft: THEME.spacing.sm,
    fontSize: 13,
    color: THEME.colors.textSecondary,
  },
  pointsSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000000',
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
  },
  pointsBtn: {
    padding: 4,
  },
  pointsVal: {
    fontFamily: THEME.typography.fonts.mono,
    fontSize: 10,
    fontWeight: THEME.typography.weights.heavy,
    paddingHorizontal: THEME.spacing.sm,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: THEME.spacing.xl,
  },
  dailyBtn: {
    backgroundColor: THEME.colors.surface,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    paddingVertical: THEME.spacing.sm,
    paddingHorizontal: THEME.spacing.md,
  },
  dailyBtnActive: {
    backgroundColor: THEME.colors.gold,
    borderColor: THEME.colors.gold,
  },
  weekdaysContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  dayCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: THEME.colors.surface,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleActive: {
    backgroundColor: THEME.colors.gold,
    borderColor: THEME.colors.gold,
  },
  dayCircleText: {
    fontSize: 9,
    color: THEME.colors.textSecondary,
    fontWeight: THEME.typography.weights.semibold,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: THEME.spacing.md,
    paddingVertical: THEME.spacing.md,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
    backgroundColor: '#050505',
  },
  modalBtn: {
    flex: 1,
    marginVertical: 0,
  },
});
