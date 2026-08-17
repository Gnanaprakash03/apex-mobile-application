import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated } from 'react-native';
import { THEME } from '../../constants/themes';
import Text from '../ui/Text';

interface OvrRingProps {
  ovr: number;
}

export function OvrRing({ ovr }: OvrRingProps) {
  const animatedScale = useRef(new Animated.Value(1)).current;

  // Pulse when OVR rating changes
  useEffect(() => {
    Animated.sequence([
      Animated.timing(animatedScale, {
        toValue: 1.08,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(animatedScale, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [ovr]);

  return (
    <View style={styles.container}>
      {/* Concentric vector dash rings */}
      <View style={[styles.orbitCircle, styles.outerOrbit, { borderStyle: 'dashed' }]} />
      <View style={[styles.orbitCircle, styles.midOrbit]} />
      
      {/* Center core dial chassis */}
      <Animated.View style={[styles.coreChassis, { transform: [{ scale: animatedScale }] }]}>
        <Text variant="display" style={styles.ovrText}>{ovr}</Text>
        <Text variant="caption" style={styles.ovrLabel}>OVR</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: THEME.spacing.xs,
    alignSelf: 'center',
  },
  orbitCircle: {
    position: 'absolute',
    borderRadius: THEME.radius.full,
    borderColor: THEME.colors.border,
    borderWidth: 1,
  },
  outerOrbit: {
    width: 134,
    height: 134,
    borderColor: THEME.colors.gold + '25',
  },
  midOrbit: {
    width: 112,
    height: 112,
    borderColor: THEME.colors.goldGlow,
  },
  coreChassis: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: THEME.colors.gold,
    backgroundColor: '#020202',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME.colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  ovrText: {
    fontSize: 34,
    lineHeight: 38,
    color: THEME.colors.gold,
    fontWeight: THEME.typography.weights.heavy,
  },
  ovrLabel: {
    fontSize: 8,
    color: THEME.colors.textSecondary,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
});

export default OvrRing;
