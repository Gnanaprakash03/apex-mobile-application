import React, { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Vibration, ScrollView } from 'react-native';
import { router } from 'expo-router';
import ScreenWrapper from '../../components/ui/ScreenWrapper';
import Text from '../../components/ui/Text';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useApexStore } from '../../store/apexStore';
import { THEME } from '../../constants/themes';
import { DIVISIONS } from '../../constants/divisions';
import { EVALUATION_QUESTIONS } from '../../constants/evaluation';
import { calculateOvr } from '../../utils/scoring';
import { DivisionType } from '../../types/apex';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export default function EvaluationScreen() {
  const completeEvaluation = useApexStore((state) => state.completeEvaluation);

  // Onboarding States
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<DivisionType, number>>({} as any);
  const [showResults, setShowResults] = useState(false);

  const currentQuestion = EVALUATION_QUESTIONS[currentQuestionIndex];
  const selectedScore = answers[currentQuestion.division];
  const divisionInfo = DIVISIONS[currentQuestion.division];

  // Actions
  const handleSelectOption = (score: number) => {
    // Mature haptic pulse
    Vibration.vibrate(15);

    // Save answer
    const newAnswers = {
      ...answers,
      [currentQuestion.division]: score,
    };
    setAnswers(newAnswers);

    // Dynamic auto-advance
    setTimeout(() => {
      if (currentQuestionIndex < EVALUATION_QUESTIONS.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        setShowResults(true);
      }
    }, 280);
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleEnterApex = () => {
    const divisionRatings = {} as Record<DivisionType, number>;
    EVALUATION_QUESTIONS.forEach((q) => {
      const score = answers[q.division] || 1;
      divisionRatings[q.division] = score * 20; // Maps 1-5 to 20-100 rating scale
    });

    completeEvaluation(divisionRatings);
    router.replace('/');
  };

  const handleRestart = () => {
    setAnswers({} as any);
    setCurrentQuestionIndex(0);
    setShowResults(false);
  };

  // 1. Questionnaire Screen Layout
  if (!showResults) {
    const currentNum = String(currentQuestionIndex + 1).padStart(2, '0');
    const totalNum = String(EVALUATION_QUESTIONS.length).padStart(2, '0');

    return (
      <ScreenWrapper style={styles.wrapper}>
        {/* Navigation & Progress HUD Header */}
        <View style={styles.flowHeader}>
          <TouchableOpacity 
            onPress={handleBack} 
            disabled={currentQuestionIndex === 0}
            style={[styles.backIconBtn, currentQuestionIndex === 0 && styles.disabledBtn]}
          >
            <MaterialCommunityIcons 
              name="chevron-left" 
              size={24} 
              color={currentQuestionIndex === 0 ? THEME.colors.textMuted : THEME.colors.text} 
            />
          </TouchableOpacity>
          <View style={styles.progressContainer}>
            <Text variant="caption" style={styles.progressLabel}>
              CALIBRATION · {currentNum} / {totalNum}
            </Text>
            {/* Elegant thin-segmented HUD progress tracker */}
            <View style={styles.hudSegmentRow}>
              {EVALUATION_QUESTIONS.map((_, idx) => {
                const isPastOrActive = idx <= currentQuestionIndex;
                return (
                  <View 
                    key={idx} 
                    style={[
                      styles.hudSegment, 
                      isPastOrActive ? styles.hudSegmentActive : styles.hudSegmentInactive,
                      idx === currentQuestionIndex && { backgroundColor: divisionInfo.color }
                    ]} 
                  />
                );
              })}
            </View>
          </View>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Division Banner Indicator */}
          <View style={styles.divisionMeta}>
            <View style={[styles.iconBox, { backgroundColor: divisionInfo.color + '0C', borderColor: divisionInfo.color + '1F' }]}>
              <MaterialCommunityIcons name={divisionInfo.icon as any} size={22} color={divisionInfo.color} />
            </View>
            <Text variant="caption" style={[styles.divisionBannerText, { color: divisionInfo.color }]}>
              {divisionInfo.key} DIVISION
            </Text>
          </View>

          {/* Question Body */}
          <Text variant="title" style={styles.questionText}>
            {currentQuestion.questionText}
          </Text>

          {/* Premium Selector Cards */}
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option) => {
              const isSelected = selectedScore === option.score;
              return (
                <TouchableOpacity
                  key={option.score}
                  activeOpacity={0.9}
                  onPress={() => handleSelectOption(option.score)}
                  style={[
                    styles.optionCard,
                    isSelected && { borderColor: THEME.colors.gold, backgroundColor: THEME.colors.surfaceElevated }
                  ]}
                >
                  <View style={[
                    styles.optionNumberCircle,
                    isSelected && { backgroundColor: THEME.colors.gold }
                  ]}>
                    <Text style={[
                      styles.optionNumber,
                      isSelected && { color: '#000000', fontWeight: THEME.typography.weights.heavy }
                    ]}>
                      {option.score}
                    </Text>
                  </View>
                  <Text style={[
                    styles.optionLabel,
                    isSelected && { color: THEME.colors.text }
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </ScreenWrapper>
    );
  }

  // 2. Results Dashboard Calculations
  const calculatedRatings = {} as Record<DivisionType, number>;
  EVALUATION_QUESTIONS.forEach((q) => {
    calculatedRatings[q.division] = (answers[q.division] || 1) * 20;
  });
  const computedOvr = calculateOvr(calculatedRatings);

  // Results Screen Layout
  return (
    <ScreenWrapper scrollable style={styles.wrapper}>
      <View style={styles.resultHeader}>
        <Text variant="caption" style={styles.resultSubtitle}>CALIBRATION STAGE COMPLETE</Text>
        <Text variant="title" style={styles.resultTitle}>INITIAL PROFILE</Text>
      </View>

      {/* Unified OVR Frame & Custom Radar Blueprint */}
      <View style={styles.visualizerContainer}>
        {/* Sleek Concentric Axis Radar-Web Placeholder */}
        <View style={styles.radarGraphicContainer}>
          <View style={[styles.radarCircle, { width: 40, height: 40, borderRadius: 20 }]} />
          <View style={[styles.radarCircle, { width: 90, height: 90, borderRadius: 45 }]} />
          <View style={[styles.radarCircle, { width: 140, height: 140, borderRadius: 70 }]} />
          
          <View style={[styles.radarAxis, { transform: [{ rotate: '0deg' }] }]} />
          <View style={[styles.radarAxis, { transform: [{ rotate: '60deg' }] }]} />
          <View style={[styles.radarAxis, { transform: [{ rotate: '120deg' }] }]} />

          {/* Axis Division Limit Dot Indicators */}
          <View style={[styles.radarDot, { top: 16, left: 86, backgroundColor: DIVISIONS.Physical.color }]} />
          <View style={[styles.radarDot, { top: 52.5 - 4, left: 155 - 4, backgroundColor: DIVISIONS.Social.color }]} />
          <View style={[styles.radarDot, { top: 127.5 - 4, left: 155 - 4, backgroundColor: DIVISIONS.Discipline.color }]} />
          <View style={[styles.radarDot, { top: 156, left: 86, backgroundColor: DIVISIONS.Mental.color }]} />
          <View style={[styles.radarDot, { top: 127.5 - 4, left: 25 - 4, backgroundColor: DIVISIONS.Intellect.color }]} />
          <View style={[styles.radarDot, { top: 52.5 - 4, left: 25 - 4, backgroundColor: DIVISIONS.Ambition.color }]} />
        </View>

        {/* Center OVR Core Badge */}
        <View style={styles.ovrCircleContainer}>
          <View style={styles.ovrCircleGlow}>
            <View style={styles.ovrCircle}>
              <Text variant="caption" style={styles.ovrLabel}>OVR</Text>
              <Text variant="display" style={styles.ovrValue}>{computedOvr}</Text>
              <Text variant="caption" style={styles.stageLabel}>LVL 1 · FORMLESS CORE</Text>
            </View>
          </View>
        </View>
      </View>

      <Text variant="caption" style={styles.statsHeader}>DIVISION CALIBRATIONS</Text>

      {/* Division Progression Grid Cards */}
      <View style={styles.statsList}>
        {EVALUATION_QUESTIONS.map((q) => {
          const divMeta = DIVISIONS[q.division];
          const rating = calculatedRatings[q.division];
          return (
            <Card key={q.division} style={styles.statCard}>
              <View style={styles.statRow}>
                <View style={styles.statLeft}>
                  <View style={[styles.statIconBox, { backgroundColor: divMeta.color + '0B' }]}>
                    <MaterialCommunityIcons name={divMeta.icon as any} size={18} color={divMeta.color} />
                  </View>
                  <Text variant="subtitle" style={styles.statName}>{divMeta.name}</Text>
                </View>
                <Text variant="subtitle" style={[styles.statValue, { color: divMeta.color, fontFamily: THEME.typography.fonts.mono }]}>
                  {rating}
                </Text>
              </View>
              <View style={styles.statBarBg}>
                <View style={[styles.statBarFill, { width: `${rating}%`, backgroundColor: divMeta.color }]} />
              </View>
            </Card>
          );
        })}
      </View>

      {/* Screen Actions */}
      <View style={styles.resultActions}>
        <Button
          title="ENTER APEX"
          onPress={handleEnterApex}
          variant="primary"
          style={styles.actionBtn}
        />
        <TouchableOpacity activeOpacity={0.8} onPress={handleRestart} style={styles.restartBtnLink}>
          <Text variant="caption" style={styles.restartBtnText}>RE-CALIBRATE ANSWERS</Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingTop: THEME.spacing.lg,
  },
  flowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: THEME.spacing.sm,
    marginBottom: THEME.spacing.lg,
  },
  backIconBtn: {
    padding: THEME.spacing.xs,
  },
  disabledBtn: {
    opacity: 0.2,
  },
  progressContainer: {
    flex: 1,
    paddingHorizontal: THEME.spacing.md,
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 9,
    letterSpacing: THEME.typography.letterSpacing.wide,
    color: THEME.colors.textSecondary,
    marginBottom: THEME.spacing.sm,
  },
  hudSegmentRow: {
    flexDirection: 'row',
    width: '90%',
    height: 2,
    gap: 4,
  },
  hudSegment: {
    flex: 1,
    height: '100%',
    borderRadius: THEME.radius.full,
  },
  hudSegmentActive: {
    backgroundColor: THEME.colors.gold,
  },
  hudSegmentInactive: {
    backgroundColor: THEME.colors.border,
  },
  scrollContent: {
    paddingBottom: THEME.spacing.xxl,
  },
  divisionMeta: {
    alignItems: 'center',
    marginVertical: THEME.spacing.lg,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: THEME.radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divisionBannerText: {
    fontSize: 10,
    marginTop: THEME.spacing.sm,
  },
  questionText: {
    textAlign: 'center',
    fontSize: 20,
    lineHeight: 28,
    marginVertical: THEME.spacing.lg,
    paddingHorizontal: THEME.spacing.sm,
  },
  optionsContainer: {
    gap: THEME.spacing.md,
    marginTop: THEME.spacing.xs,
  },
  optionCard: {
    backgroundColor: THEME.colors.surface,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.md,
    padding: THEME.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionNumberCircle: {
    width: 26,
    height: 26,
    borderRadius: THEME.radius.full,
    backgroundColor: THEME.colors.borderHighContrast,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: THEME.spacing.md,
  },
  optionNumber: {
    color: THEME.colors.textSecondary,
    fontSize: 13,
    fontFamily: THEME.typography.fonts.mono,
  },
  optionLabel: {
    flex: 1,
    color: THEME.colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  // Results dashboard styles
  resultHeader: {
    alignItems: 'center',
    marginVertical: THEME.spacing.lg,
  },
  resultSubtitle: {
    fontSize: 9,
    color: THEME.colors.textAccent,
  },
  resultTitle: {
    marginTop: THEME.spacing.xs,
    fontSize: 26,
    letterSpacing: THEME.typography.letterSpacing.normal,
  },
  visualizerContainer: {
    height: 220,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: THEME.spacing.lg,
  },
  radarGraphicContainer: {
    width: 180,
    height: 180,
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarCircle: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(197, 160, 89, 0.04)',
    borderStyle: 'dashed',
  },
  radarAxis: {
    position: 'absolute',
    width: 150,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  radarDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 2,
  },
  ovrCircleContainer: {
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ovrCircleGlow: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: 'rgba(197, 160, 89, 0.02)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(197, 160, 89, 0.04)',
  },
  ovrCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#030303',
    borderWidth: 1,
    borderColor: THEME.colors.borderMetallic,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME.colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
  },
  ovrLabel: {
    fontSize: 9,
    color: THEME.colors.textSecondary,
    letterSpacing: THEME.typography.letterSpacing.extraWide,
  },
  ovrValue: {
    color: THEME.colors.gold,
    fontSize: 48,
    lineHeight: 52,
    marginVertical: 2,
  },
  stageLabel: {
    fontSize: 7,
    letterSpacing: THEME.typography.letterSpacing.wide,
    color: THEME.colors.textMuted,
  },
  statsHeader: {
    fontSize: 9,
    color: THEME.colors.textSecondary,
    marginTop: THEME.spacing.lg,
    marginBottom: THEME.spacing.sm,
  },
  statsList: {
    gap: THEME.spacing.sm,
    marginBottom: THEME.spacing.xl,
  },
  statCard: {
    padding: THEME.spacing.md,
    marginVertical: 0,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: THEME.spacing.sm,
  },
  statLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIconBox: {
    width: 26,
    height: 26,
    borderRadius: THEME.radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: THEME.spacing.sm,
  },
  statName: {
    fontSize: 13,
  },
  statValue: {
    fontSize: 14,
  },
  statBarBg: {
    height: 2,
    backgroundColor: THEME.colors.border,
    borderRadius: THEME.radius.full,
    overflow: 'hidden',
  },
  statBarFill: {
    height: '100%',
    borderRadius: THEME.radius.full,
  },
  resultActions: {
    gap: THEME.spacing.lg,
    marginTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.xxl,
  },
  actionBtn: {
    marginVertical: 0,
    width: '100%',
  },
  restartBtnLink: {
    alignSelf: 'center',
    paddingVertical: THEME.spacing.sm,
  },
  restartBtnText: {
    fontSize: 10,
    color: THEME.colors.textSecondary,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
});
