import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Polygon, Line, Circle, Text as SvgText } from 'react-native-svg';
import { THEME } from '../../constants/themes';
import { DIVISION_LIST } from '../../constants/divisions';
import { DivisionType } from '../../types/apex';

interface DivisionRadarProps {
  ratings: Record<DivisionType, number>;
}

const cx = 130;
const cy = 130;
const R = 85;

export function DivisionRadar({ ratings }: DivisionRadarProps) {
  // State for smoothly interpolated rating values
  const [currentRatings, setCurrentRatings] = useState<Record<DivisionType, number>>({ ...ratings });

  useEffect(() => {
    let animationFrameId: number;
    const duration = 650; // 650ms transition speed
    const start = performance.now();
    const initialRatings = { ...currentRatings };

    const animate = (time: number) => {
      const elapsed = time - start;
      const progress = Math.min(1, elapsed / duration);
      
      // Easing function: easeInOutCubic
      const ease = progress < 0.5 
        ? 4 * progress * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      const nextRatings = {} as Record<DivisionType, number>;
      Object.keys(ratings).forEach((key) => {
        const div = key as DivisionType;
        const diff = ratings[div] - initialRatings[div];
        nextRatings[div] = initialRatings[div] + diff * ease;
      });

      setCurrentRatings(nextRatings);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [ratings]);

  // Points string of the filled rating polygon
  const polygonPoints = DIVISION_LIST.map((division, i) => {
    const rating = currentRatings[division.key] || 0;
    const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
    const x = cx + R * (rating / 100) * Math.cos(angle);
    const y = cy + R * (rating / 100) * Math.sin(angle);
    return `${x},${y}`;
  }).join(' ');

  // Outer bounds grid coordinate helper
  const getHexPoints = (level: number) => {
    return DIVISION_LIST.map((_, i) => {
      const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
      const x = cx + R * (level / 100) * Math.cos(angle);
      const y = cy + R * (level / 100) * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  };

  const gridLevels = [25, 50, 75, 100];

  return (
    <View style={styles.container}>
      <Svg width="260" height="260" viewBox="0 0 260 260">
        {/* Concentric hexagonal grid rings */}
        {gridLevels.map((lvl) => (
          <Polygon
            key={lvl}
            points={getHexPoints(lvl)}
            fill="none"
            stroke={THEME.colors.borderTranslucent}
            strokeWidth="0.8"
          />
        ))}

        {/* Diagonal axis lines */}
        {DIVISION_LIST.map((division, i) => {
          const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
          const x = cx + R * Math.cos(angle);
          const y = cy + R * Math.sin(angle);
          return (
            <Line
              key={division.key}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke={THEME.colors.border}
              strokeWidth="0.8"
            />
          );
        })}

        {/* Animated polygon representation of current ratings */}
        <Polygon
          points={polygonPoints}
          fill={THEME.colors.gold + '1F'} // low opacity gold fill
          stroke={THEME.colors.gold}
          strokeWidth="1.5"
        />

        {/* Vertex dots indicating exact values for each division */}
        {DIVISION_LIST.map((division, i) => {
          const rating = currentRatings[division.key] || 0;
          const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
          const x = cx + R * (rating / 100) * Math.cos(angle);
          const y = cy + R * (rating / 100) * Math.sin(angle);

          return (
            <Circle
              key={division.key}
              cx={x}
              cy={y}
              r="3.5"
              fill={division.color}
              stroke="#000000"
              strokeWidth="1"
            />
          );
        })}

        {/* Outer label texts for division coordinates */}
        {DIVISION_LIST.map((division, i) => {
          const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
          const labelDist = R + 18;
          const x = cx + labelDist * Math.cos(angle);
          // Vertical shift adjustment depending on orientation to avoid overlaps
          let y = cy + labelDist * Math.sin(angle);
          if (angle === -Math.PI / 2) y += 1; // Top label
          if (angle === Math.PI / 2) y += 5;  // Bottom label
          if (angle > -Math.PI / 2 && angle < Math.PI / 2) y += 3; // Right side
          if (angle > Math.PI / 2 || angle < -Math.PI / 2) y += 3; // Left side

          return (
            <SvgText
              key={division.key}
              x={x}
              y={y}
              fill={division.color}
              fontSize="8"
              fontFamily={THEME.typography.fonts.mono}
              fontWeight="bold"
              textAnchor="middle"
            >
              {division.name.substring(0, 3).toUpperCase()}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: THEME.spacing.md,
    alignSelf: 'center',
  },
});

export default DivisionRadar;
