import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Easing } from 'react-native';
import { THEME } from '../../constants/themes';
import Text from '../ui/Text';
import { EvolutionStage } from '../../constants/evolution';

interface EvolutionDisplayProps {
  stage: EvolutionStage;
}

export function EvolutionDisplay({ stage }: EvolutionDisplayProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse animation representing breathing core energy
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.04,
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.96,
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Constant rotation loop for high-tech core shard
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 24000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Background blueprint alignment grid */}
      <View style={styles.radarGrid}>
        <View style={styles.gridLineH} />
        <View style={styles.gridLineV} />
      </View>

      {/* Abstract geometric core visualizer */}
      <Animated.View
        style={[
          styles.coreVisual,
          {
            transform: [{ scale: pulseAnim }, { rotate: spin }],
          },
        ]}
      >
        <View style={styles.innerBox} />
        <View style={[styles.innerBox, { transform: [{ rotate: '45deg' }] }]} />
        <View style={styles.coreDot} />
      </Animated.View>

      {/* Level and Stage information */}
      <View style={styles.metaRow}>
        <Text variant="accent" style={styles.stageLevel}>
          LEVEL {String(stage.level).padStart(2, '0')}
        </Text>
        <Text variant="title" style={styles.stageName}>
          {stage.name.toUpperCase()}
        </Text>
        <Text variant="body" style={styles.stageDesc}>
          {stage.description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: THEME.spacing.xs,
    backgroundColor: '#020202',
    borderWidth: 1,
    borderColor: THEME.colors.borderTranslucent,
    borderRadius: THEME.radius.md,
    overflow: 'hidden',
    position: 'relative',
    paddingVertical: THEME.spacing.md,
  },
  radarGrid: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.1,
  },
  gridLineH: {
    width: '80%',
    height: 1,
    backgroundColor: THEME.colors.gold,
  },
  gridLineV: {
    height: '60%',
    width: 1,
    backgroundColor: THEME.colors.gold,
  },
  coreVisual: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: THEME.spacing.sm,
  },
  innerBox: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderWidth: 1,
    borderColor: THEME.colors.gold,
    backgroundColor: 'transparent',
    opacity: 0.7,
  },
  coreDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.colors.gold,
    shadowColor: THEME.colors.gold,
    shadowOpacity: 0.8,
    shadowRadius: 5,
  },
  metaRow: {
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.md,
  },
  stageLevel: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    marginBottom: 2,
  },
  stageName: {
    fontSize: 15,
    color: THEME.colors.text,
    letterSpacing: THEME.typography.letterSpacing.normal,
    marginBottom: 4,
  },
  stageDesc: {
    fontSize: 10,
    lineHeight: 14,
    color: THEME.colors.textMuted,
    textAlign: 'center',
  },
});

export default EvolutionDisplay;
