import React, { useRef } from 'react';
import { StyleSheet, Animated, Pressable } from 'react-native';
import { THEME } from '../../constants/themes';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { triggerHaptic } from '../../services/hapticService';
import { playHabitCompletionSound } from '../../services/audioService';

interface HoldToCompleteProps {
  onComplete: () => void;
  completed: boolean;
  color?: string;
  disabled?: boolean;
}

export function HoldToComplete({ 
  onComplete, 
  completed, 
  color = THEME.colors.gold,
  disabled = false
}: HoldToCompleteProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (completed || disabled) return;
    
    triggerHaptic('holdStarted');

    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 1100,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        triggerHaptic('completion');
        playHabitCompletionSound();
        onComplete();
        animatedValue.setValue(0);
      }
    });
  };

  const handlePressOut = () => {
    if (completed || disabled) return;
    
    Animated.timing(animatedValue, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const scale = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.1, 1],
    extrapolate: 'clamp',
  });

  const opacity = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.3, 0.6, 1],
    extrapolate: 'clamp',
  });

  const activeColor = disabled ? THEME.colors.border : color;

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={({ pressed }) => [
        styles.container,
        { borderColor: activeColor },
        pressed && !completed && !disabled && styles.pressed,
        completed && { backgroundColor: color, borderColor: color }
      ]}
    >
      {!completed && !disabled && (
        <Animated.View
          style={[
            styles.fillCircle,
            {
              backgroundColor: color,
              transform: [{ scale }],
              opacity,
            },
          ]}
        />
      )}
      
      {completed ? (
        <MaterialCommunityIcons name="check" size={16} color="#000000" />
      ) : disabled ? (
        <MaterialCommunityIcons name="lock-outline" size={16} color={THEME.colors.textMuted} />
      ) : (
        <MaterialCommunityIcons name="fingerprint" size={18} color={color} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#050505',
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  fillCircle: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
  },
});

export default HoldToComplete;
