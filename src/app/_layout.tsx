import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { THEME } from '../constants/themes';
import { useApexStore } from '../store/apexStore';
import Text from '../components/ui/Text';
import Button from '../components/ui/Button';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

// Prevent splash screen auto-hiding during initial load
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const isHydrated = useApexStore((state) => state.isHydrated);
  const hydrationError = useApexStore((state) => state.hydrationError);
  const initStore = useApexStore((state) => state.initStore);

  useEffect(() => {
    // Open SQLite connections and sync state on startup
    initStore().then(() => {
      SplashScreen.hideAsync();
    });
  }, []);

  // 1. Error Gate: Render if DB fails to boot
  if (hydrationError) {
    return (
      <View style={styles.errorContainer}>
        <View style={styles.errorBox}>
          <MaterialCommunityIcons name="alert-octagon" size={44} color="#E05B5B" style={styles.errorIcon} />
          <Text variant="title" style={styles.errorTitle}>SYSTEM ANOMALY</Text>
          <Text variant="body" style={styles.errorBody}>
            The APEX core database layer failed to initialize. Local storage access might be restricted or corrupted.
            {"\n\n"}
            <Text style={styles.technicalText}>{hydrationError}</Text>
          </Text>
          <Button
            title="REBOOT DOSSIER"
            onPress={() => initStore()}
            variant="primary"
            style={styles.retryBtn}
          />
        </View>
      </View>
    );
  }

  // 2. Loading Gate: Render while DB is initializing
  if (!isHydrated) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="display" style={styles.loadingLogo}>APEX</Text>
        <ActivityIndicator size="small" color={THEME.colors.gold} style={styles.spinner} />
        <Text variant="caption" style={styles.loadingText}>INITIALIZING CORE DOSSIER...</Text>
      </View>
    );
  }

  // 3. Main Navigation Stack
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: THEME.colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen 
        name="evaluation/index" 
        options={{ 
          presentation: 'modal', 
          headerShown: false 
        }} 
      />
      <Stack.Screen 
        name="settings/index" 
        options={{ 
          presentation: 'card', 
          headerShown: false 
        }} 
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingLogo: {
    color: THEME.colors.gold,
    fontSize: 44,
    marginBottom: THEME.spacing.md,
  },
  spinner: {
    marginVertical: THEME.spacing.md,
  },
  loadingText: {
    fontSize: 8,
    color: THEME.colors.textMuted,
    letterSpacing: THEME.typography.letterSpacing.wide,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: THEME.spacing.xl,
  },
  errorBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: THEME.spacing.xl,
    borderWidth: 1,
    borderColor: '#E05B5B30',
    borderRadius: THEME.radius.md,
    backgroundColor: THEME.colors.surface,
  },
  errorIcon: {
    marginBottom: THEME.spacing.md,
  },
  errorTitle: {
    fontSize: 18,
    color: '#E05B5B',
    marginBottom: THEME.spacing.sm,
  },
  errorBody: {
    textAlign: 'center',
    lineHeight: 18,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    marginBottom: THEME.spacing.xl,
  },
  technicalText: {
    fontFamily: THEME.typography.fonts.mono,
    fontSize: 10,
    color: THEME.colors.textMuted,
  },
  retryBtn: {
    width: '100%',
    marginVertical: 0,
  },
});
