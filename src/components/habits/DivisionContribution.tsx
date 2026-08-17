import React from 'react';
import { StyleSheet, View } from 'react-native';
import { THEME } from '../../constants/themes';
import { DIVISIONS } from '../../constants/divisions';
import { DivisionType } from '../../types/apex';
import Text from '../ui/Text';

interface DivisionContributionProps {
  contributions: Record<DivisionType, number>;
}

export function DivisionContribution({ contributions }: DivisionContributionProps) {
  const activeContributions = Object.entries(contributions).filter(([_, points]) => points > 0);

  return (
    <View style={styles.container}>
      {activeContributions.map(([divKey, points]) => {
        const divMeta = DIVISIONS[divKey as DivisionType];
        return (
          <View key={divKey} style={[styles.badge, { borderColor: divMeta.color + '20' }]}>
            <Text style={[styles.text, { color: divMeta.color }]}>
              {divMeta.name.substring(0, 3).toUpperCase()} +{points}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: THEME.spacing.xs,
  },
  badge: {
    borderWidth: 1,
    borderRadius: THEME.radius.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#000000',
  },
  text: {
    fontFamily: THEME.typography.fonts.mono,
    fontSize: 9,
    fontWeight: THEME.typography.weights.semibold,
  },
});

export default DivisionContribution;
