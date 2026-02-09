import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const handleOAuthLogin = async (provider: 'google' | 'kakao') => {
    try {
      setLoading(provider);
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: Linking.createURL('/'),
          skipBrowserRedirect: false,
        },
      });

      if (error) throw error;
    } catch (error: any) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(null);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="brush-outline" size={60} color={theme.tint} />
          <Text style={[styles.title, { color: theme.text }]}>ARTIS</Text>
          <Text style={[styles.subtitle, { color: theme.muted }]}>Premium Art Brokerage Platform</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.oauthButton, { backgroundColor: '#FEE500' }]} 
            onPress={() => handleOAuthLogin('kakao')}
            disabled={!!loading}
          >
            {loading === 'kakao' ? (
              <ActivityIndicator color="#3C1E1E" />
            ) : (
              <>
                <Ionicons name="chatbubble" size={20} color="#3C1E1E" style={styles.buttonIcon} />
                <Text style={[styles.oauthButtonText, { color: '#3C1E1E' }]}>Continue with Kakao</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.oauthButton, { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DDDDDD' }]} 
            onPress={() => handleOAuthLogin('google')}
            disabled={!!loading}
          >
            {loading === 'google' ? (
              <ActivityIndicator color="#000000" />
            ) : (
              <>
                <Ionicons name="logo-google" size={20} color="#EA4335" style={styles.buttonIcon} />
                <Text style={[styles.oauthButtonText, { color: '#000000' }]}>Continue with Google</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 4,
    marginTop: 16,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 8,
    fontWeight: '400',
  },
  form: {
    width: '100%',
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  oauthButton: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonIcon: {
    marginRight: 10,
  },
  oauthButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
