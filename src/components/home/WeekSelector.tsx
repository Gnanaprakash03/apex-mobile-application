import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { THEME } from '../../constants/themes';
import Text from '../ui/Text';
import { getTodayDateString } from '../../utils/dates';

interface WeekSelectorProps {
  selectedDateStr: string;
  onSelectDate: (dateStr: string) => void;
}

export function WeekSelector({ selectedDateStr, onSelectDate }: WeekSelectorProps) {
  const todayStr = getTodayDateString();
  
  // Parse with T00:00:00 to enforce local timezone parsing across environments
  const date = new Date(selectedDateStr + 'T00:00:00');
  const dayOfWeek = date.getDay();
  
  // Rewind to Sunday of the selected date's week
  const sunday = new Date(date);
  sunday.setDate(date.getDate() - dayOfWeek);

  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    const nextDay = new Date(sunday);
    nextDay.setDate(sunday.getDate() + i);
    const year = nextDay.getFullYear();
    const month = String(nextDay.getMonth() + 1).padStart(2, '0');
    const day = String(nextDay.getDate()).padStart(2, '0');
    const nextDayStr = `${year}-${month}-${day}`;
    
    weekDays.push({
      dateStr: nextDayStr,
      dayNum: nextDay.getDate(),
      dayLabel: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][i],
    });
  }

  return (
    <View style={styles.container}>
      {weekDays.map((wd) => {
        const isSelected = wd.dateStr === selectedDateStr;
        const isToday = wd.dateStr === todayStr;
        
        return (
          <TouchableOpacity
            key={wd.dateStr}
            activeOpacity={0.85}
            onPress={() => onSelectDate(wd.dateStr)}
            style={styles.dayCol}
          >
            <Text variant="caption" style={[styles.dayLabelText, isSelected && styles.selectedText]}>
              {wd.dayLabel}
            </Text>
            
            <View style={[
              styles.numCircle,
              isToday && styles.todayCircle,
              isSelected && styles.selectedCircle,
            ]}>
              <Text style={[
                styles.dayNumText, 
                isSelected && styles.selectedNumText,
                isToday && !isSelected && styles.todayNumText
              ]}>
                {wd.dayNum}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#030303',
    borderColor: THEME.colors.borderTranslucent,
    borderWidth: 1,
    borderRadius: THEME.radius.sm,
    paddingVertical: THEME.spacing.sm,
    paddingHorizontal: THEME.spacing.xs,
    marginVertical: THEME.spacing.sm,
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 2,
  },
  dayLabelText: {
    fontSize: 8,
    color: THEME.colors.textMuted,
    marginBottom: 4,
    fontWeight: THEME.typography.weights.semibold,
  },
  numCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayCircle: {
    borderColor: THEME.colors.gold + '40',
    borderWidth: 1,
  },
  selectedCircle: {
    backgroundColor: THEME.colors.gold,
  },
  dayNumText: {
    fontSize: 11,
    color: THEME.colors.textSecondary,
    fontWeight: THEME.typography.weights.semibold,
    fontFamily: THEME.typography.fonts.mono,
  },
  selectedNumText: {
    color: '#000000',
    fontWeight: THEME.typography.weights.heavy,
  },
  todayNumText: {
    color: THEME.colors.gold,
  },
  selectedText: {
    color: THEME.colors.gold,
  },
});

export default WeekSelector;
