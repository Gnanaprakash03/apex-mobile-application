import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import ScreenWrapper from '../../components/ui/ScreenWrapper';
import Text from '../../components/ui/Text';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useApexStore } from '../../store/apexStore';
import { THEME } from '../../constants/themes';
import { DIVISION_LIST, DIVISIONS } from '../../constants/divisions';
import { DivisionType } from '../../types/apex';
import { CompletionType } from '../../types/habits';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AddHabitScreen() {
  const addHabit = useApexStore((state) => state.addHabit);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<DivisionType>('Discipline');
  const [completionType, setCompletionType] = useState<CompletionType>('boolean');
  const [targetValue, setTargetValue] = useState('');
  const [unit, setUnit] = useState('');
  
  // Multi-division allocations
  const [pointAllocations, setPointAllocations] = useState<Record<DivisionType, number>>({
    Physical: 0,
    Social: 0,
    Discipline: 0,
    Mental: 0,
    Intellect: 0,
    Ambition: 0,
  });

  // Schedule selection
  const [schedule, setSchedule] = useState<string[]>(['daily']);

  const handleToggleDivision = (divKey: DivisionType) => {
    setPointAllocations(prev => {
      const currentVal = prev[divKey];
      return {
        ...prev,
        [divKey]: currentVal > 0 ? 0 : 1, // Start at 1 point if checked, 0 if unchecked
      };
    });
  };

  const handleIncrementPoints = (divKey: DivisionType, inc: number) => {
    setPointAllocations(prev => {
      const currentVal = prev[divKey];
      if (currentVal === 0 && inc < 0) return prev; // Cannot decrement unselected
      const newVal = Math.min(5, Math.max(currentVal === 0 ? 1 : 0, currentVal + inc));
      return {
        ...prev,
        [divKey]: newVal,
      };
    });
  };

  const handleToggleDay = (day: string) => {
    setSchedule(prev => {
      if (prev.includes('daily')) {
        // Switch from daily to specific day
        return [day];
      }
      
      const next = prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day];
      
      return next.length === 0 || next.length === 7 ? ['daily'] : next;
    });
  };

  const handleSetDaily = () => {
    setSchedule(['daily']);
  };

  const handleCreate = () => {
    if (!name.trim()) {
      Alert.alert('Calibrations Error', 'Protocol name must be defined.');
      return;
    }

    // Filter points allocations
    const finalAllocations = { ...pointAllocations };
    const activeDivisions = Object.entries(finalAllocations).filter(([_, points]) => points > 0);
    
    if (activeDivisions.length === 0) {
      Alert.alert('Calibrations Error', 'Protocol must allocate points to at least one division.');
      return;
    }

    const totalPoints = activeDivisions.reduce((sum, [_, pts]) => sum + pts, 0);

    addHabit({
      name: name.trim(),
      description: description.trim() || 'No documentation provided.',
      category,
      pointContributions: finalAllocations,
      completionType,
      targetValue: completionType !== 'boolean' ? parseInt(targetValue) || undefined : undefined,
      unit: completionType !== 'boolean' ? unit.trim() || undefined : undefined,
      schedule,
      weight: Math.max(1, totalPoints), // Weight corresponds to total allocated points
    });

    // Reset inputs
    setName('');
    setDescription('');
    setCategory('Discipline');
    setCompletionType('boolean');
    setTargetValue('');
    setUnit('');
    setPointAllocations({
      Physical: 0,
      Social: 0,
      Discipline: 0,
      Mental: 0,
      Intellect: 0,
      Ambition: 0,
    });
    setSchedule(['daily']);

    Alert.alert('Protocol Initiated', 'Your habit protocol has been deployed.');
    router.push('/');
  };

  return (
    <ScreenWrapper scrollable style={styles.container}>
      <View style={styles.header}>
        <Text variant="accent">DEPLOY CENTRE</Text>
        <Text variant="title" style={styles.title}>CREATE PROTOCOL</Text>
      </View>

      {/* Basic Info Card */}
      <Card style={styles.formCard}>
        <Text variant="caption" style={styles.inputLabel}>PROTOCOL NAME</Text>
        <TextInput
          placeholder="e.g. Morning Cardio"
          placeholderTextColor={THEME.colors.textMuted}
          value={name}
          onChangeText={setName}
          style={styles.textInput}
        />

        <Text variant="caption" style={styles.inputLabel}>DOCUMENTATION (DESCRIPTION)</Text>
        <TextInput
          placeholder="Define standard instructions..."
          placeholderTextColor={THEME.colors.textMuted}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          style={[styles.textInput, styles.textArea]}
        />
      </Card>

      {/* Primary Category Selector */}
      <Text variant="caption" style={styles.sectionHeader}>PRIMARY DIVISION CATEGORY</Text>
      <View style={styles.categoryGrid}>
        {DIVISION_LIST.map((division) => {
          const isSelected = category === division.key;
          return (
            <TouchableOpacity
              key={division.key}
              activeOpacity={0.8}
              onPress={() => setCategory(division.key)}
              style={[
                styles.categoryButton,
                { borderColor: isSelected ? division.color : THEME.colors.border },
                isSelected && { backgroundColor: division.color + '09' }
              ]}
            >
              <MaterialCommunityIcons 
                name={division.icon as any} 
                size={16} 
                color={isSelected ? division.color : THEME.colors.textSecondary} 
              />
              <Text variant="caption" style={[styles.categoryBtnText, isSelected && { color: division.color }]}>
                {division.name.substring(0, 3)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Multi-Division Points Matrix */}
      <Text variant="caption" style={styles.sectionHeader}>DIVISION POINTS ALLOCATION</Text>
      <Card style={styles.formCard}>
        {DIVISION_LIST.map((division) => {
          const points = pointAllocations[division.key];
          const isSelected = points > 0;
          return (
            <View key={division.key} style={styles.allocationRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleToggleDivision(division.key)}
                style={styles.allocationLeft}
              >
                <MaterialCommunityIcons
                  name={isSelected ? 'checkbox-marked' : 'checkbox-blank-outline'}
                  size={20}
                  color={isSelected ? division.color : THEME.colors.textMuted}
                />
                <Text variant="body" style={[styles.allocationName, isSelected && { color: THEME.colors.text }]}>
                  {division.name}
                </Text>
              </TouchableOpacity>

              {isSelected && (
                <View style={styles.pointsSelector}>
                  <TouchableOpacity
                    onPress={() => handleIncrementPoints(division.key, -1)}
                    style={styles.pointsBtn}
                  >
                    <MaterialCommunityIcons name="minus" size={14} color={THEME.colors.text} />
                  </TouchableOpacity>
                  <Text style={[styles.pointsValText, { color: division.color }]}>+{points}</Text>
                  <TouchableOpacity
                    onPress={() => handleIncrementPoints(division.key, 1)}
                    style={styles.pointsBtn}
                  >
                    <MaterialCommunityIcons name="plus" size={14} color={THEME.colors.text} />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })}
      </Card>

      {/* Completion Types */}
      <Text variant="caption" style={styles.sectionHeader}>COMPLETION TYPE</Text>
      <View style={styles.typeGrid}>
        {['boolean', 'quantity', 'duration'].map((type) => {
          const isSelected = completionType === type;
          return (
            <TouchableOpacity
              key={type}
              activeOpacity={0.8}
              onPress={() => setCompletionType(type as CompletionType)}
              style={[
                styles.typeBtn,
                isSelected && styles.typeBtnSelected
              ]}
            >
              <Text variant="caption" style={[styles.typeBtnText, isSelected && { color: '#000000' }]}>
                {type.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {completionType !== 'boolean' && (
        <Card style={styles.formCard}>
          <View style={styles.metricsRow}>
            <View style={{ flex: 1, marginRight: THEME.spacing.md }}>
              <Text variant="caption" style={styles.inputLabel}>TARGET VALUE</Text>
              <TextInput
                placeholder="e.g. 500"
                placeholderTextColor={THEME.colors.textMuted}
                value={targetValue}
                onChangeText={setTargetValue}
                keyboardType="numeric"
                style={styles.textInput}
              />
            </View>
            <View style={{ width: 100 }}>
              <Text variant="caption" style={styles.inputLabel}>UNIT</Text>
              <TextInput
                placeholder="e.g. ml, reps"
                placeholderTextColor={THEME.colors.textMuted}
                value={unit}
                onChangeText={setUnit}
                style={styles.textInput}
              />
            </View>
          </View>
        </Card>
      )}

      {/* Schedule Selection */}
      <Text variant="caption" style={styles.sectionHeader}>SCHEDULE</Text>
      <Card style={styles.formCard}>
        <View style={styles.scheduleRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleSetDaily}
            style={[
              styles.dailyBtn,
              schedule.includes('daily') && styles.dailyBtnActive
            ]}
          >
            <Text variant="caption" style={schedule.includes('daily') && { color: '#000000' }}>DAILY</Text>
          </TouchableOpacity>

          <View style={styles.weekdaysContainer}>
            {WEEKDAYS.map((day) => {
              const isSelected = !schedule.includes('daily') && schedule.includes(day);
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
                  <Text style={[styles.dayText, isSelected && styles.dayTextActive]}>
                    {day.substring(0, 1)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Card>

      <Button
        title="DEPLOY PROTOCOL"
        onPress={handleCreate}
        variant="primary"
        style={styles.deployBtn}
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
  formCard: {
    padding: THEME.spacing.md,
    marginVertical: THEME.spacing.xs,
  },
  inputLabel: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    marginBottom: THEME.spacing.xs,
  },
  textInput: {
    backgroundColor: '#030303',
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: THEME.spacing.sm,
    color: THEME.colors.text,
    fontSize: 13,
    marginBottom: THEME.spacing.md,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: 'top',
    marginBottom: 0,
  },
  sectionHeader: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    marginTop: THEME.spacing.lg,
    marginBottom: THEME.spacing.sm,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: THEME.spacing.xs,
    marginVertical: THEME.spacing.xs,
  },
  categoryButton: {
    flex: 1,
    minWidth: '30%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: THEME.spacing.sm,
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    backgroundColor: THEME.colors.surface,
    gap: 6,
  },
  categoryBtnText: {
    fontSize: 8,
  },
  allocationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: THEME.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.borderTranslucent,
  },
  allocationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  allocationName: {
    marginLeft: THEME.spacing.sm,
    fontSize: 14,
    color: THEME.colors.textSecondary,
  },
  pointsSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#050505',
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    paddingHorizontal: 2,
  },
  pointsBtn: {
    padding: 6,
  },
  pointsValText: {
    fontFamily: THEME.typography.fonts.mono,
    fontSize: 12,
    fontWeight: THEME.typography.weights.heavy,
    paddingHorizontal: THEME.spacing.sm,
  },
  typeGrid: {
    flexDirection: 'row',
    gap: THEME.spacing.sm,
    marginVertical: THEME.spacing.xs,
  },
  typeBtn: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    paddingVertical: THEME.spacing.md,
    alignItems: 'center',
  },
  typeBtnSelected: {
    backgroundColor: THEME.colors.gold,
    borderColor: THEME.colors.gold,
  },
  typeBtnText: {
    fontSize: 8,
  },
  metricsRow: {
    flexDirection: 'row',
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    width: 28,
    height: 28,
    borderRadius: 14,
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
  dayText: {
    fontSize: 10,
    color: THEME.colors.textSecondary,
    fontWeight: THEME.typography.weights.semibold,
  },
  dayTextActive: {
    color: '#000000',
  },
  deployBtn: {
    marginTop: THEME.spacing.xl,
    marginBottom: THEME.spacing.xxl,
    width: '100%',
  },
});
