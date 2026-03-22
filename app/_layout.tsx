import AsyncStorage from '@react-native-async-storage/async-storage';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import { Stack, useGlobalSearchParams, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { WishlistProvider } from '@/hooks/useWishlist';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const colorScheme = useColorScheme();

  const rootNavigationState = useRootNavigationState();
  const params = useGlobalSearchParams();
  const url = Linking.useURL();

  useEffect(() => {
    if (loading) return;
    if (!rootNavigationState?.key) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!session && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (session && inAuthGroup) {
      router.replace('/');
    } else if (session) {
      const isPaymentFlow = segments[0] === 'payment' || (segments[0] === 'purchase' && segments[1] === 'callback');
      
      const checkAndRecoverPayment = async () => {
        // Intensive check for payment results in URL/Params
        const hasPaymentResult = params.imp_success || params.success || params.imp_uid;
        const urlHasPaymentResult = url && (url.includes('imp_success') || url.includes('merchant_uid') || url.includes('success=true'));

        if (!isPaymentFlow && (hasPaymentResult || urlHasPaymentResult)) {
          
          let targetParams: any = params;
          if (urlHasPaymentResult && !hasPaymentResult) {
            const parsed = Linking.parse(url || '');
            targetParams = { ...targetParams, ...parsed.queryParams };
          }

          router.replace({
            pathname: '/purchase/callback',
            params: targetParams
          });
        } 
        // FALLBACK: If we are at root with NO info, check AsyncStorage
        else if (!isPaymentFlow && url === 'artis://' && segments.length === 1 && segments[0] === '(tabs)') {
          try {
            const stored = await AsyncStorage.getItem('PENDING_PAY_INFO');
            if (stored) {
               const context = JSON.parse(stored);
               // Check if it was saved recently (last 10 mins)
               if (Date.now() - context.timestamp < 1000 * 60 * 10) {
                 router.replace({
                   pathname: '/purchase/callback',
                   params: { ...context, status: 'success', imp_uid: 'unknown_at_return' }
                 });
               }
            }
          } catch (e) {
            // Recovery failed
          }
        }
      };

      checkAndRecoverPayment();
    }
  }, [session, loading, segments, rootNavigationState?.key, params, url]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)/login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="artist/upload" options={{ headerShown: false }} />
        <Stack.Screen name="product/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="purchase/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="payment/index" options={{ presentation: 'modal', headerShown: true, headerTitle: 'Payment' }} />
        <Stack.Screen name="purchase/callback" options={{ presentation: 'card', headerShown: false }} />
        <Stack.Screen name="orders" options={{ presentation: 'card', headerShown: false }} />
        <Stack.Screen name="profile/edit" options={{ presentation: 'modal', headerShown: false }} />
        <Stack.Screen name="wishlist" options={{ presentation: 'card', headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <AuthProvider>
      <WishlistProvider>
        <RootLayoutNav />
      </WishlistProvider>
    </AuthProvider>
  );
}
