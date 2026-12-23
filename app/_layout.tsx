import '@/global.css';
import { Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold } from '@expo-google-fonts/archivo';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, useFonts } from '@expo-google-fonts/inter';
import { InterTight_400Regular, InterTight_500Medium, InterTight_600SemiBold } from '@expo-google-fonts/inter-tight';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ApiSync } from '@/components/ApiSync';
import { DevToggle } from '@/components/states';
import { ChoiceHost, ToastHost } from '@/components/ui';
import { SessionProvider } from '@/hooks/useSession';
import { StoreProvider, useStore } from '@/hooks/useStore';
import { queryClient } from '@/lib/api/query';
import { setupNotifications } from '@/lib/notify';

SplashScreen.preventAutoHideAsync();

// Routes that show as a bottom sheet over the current screen.
const sheets = [
  'start',
  'product-picker',
  'credits',
  'no-credits',
  'person-picker',
  'brand/colours',
  'brand/fonts',
  'brand/switch',
  'product/delete',
  'paywall/leave',
];

function Nav() {
  const { c, isDark } = useStore();
  useEffect(() => {
    setupNotifications();
  }, []);
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="paywall/index" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="consent" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        {sheets.map((s) => (
          <Stack.Screen key={s} name={s} options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
        ))}
      </Stack>
      <ToastHost />
      <ChoiceHost />
      <DevToggle />
      <ApiSync />
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({ Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, InterTight_400Regular, InterTight_500Medium, InterTight_600SemiBold });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <SessionProvider>
            <StoreProvider>
              <Nav />
            </StoreProvider>
          </SessionProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
