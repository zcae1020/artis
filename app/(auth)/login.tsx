import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as AuthSession from 'expo-auth-session';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const handleOAuthLogin = async (provider: 'google' | 'kakao') => {
    try {
      setLoading(provider);
      
      const redirectUrl = AuthSession.makeRedirectUri();
      
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;

      const res = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

      if (res.type === 'success') {
        const { url } = res;
        
        // 더 강력한 토큰 추출 (해시와 쿼리 모두 대응)
        const extractParams = (urlStr: string) => {
          const params: Record<string, string> = {};
          // # 뒤의 값들과 ? 뒤의 값들을 모두 추출
          const regex = /[#?&]([^=#?&]+)=([^&#?]*)/g;
          let match;
          while ((match = regex.exec(urlStr)) !== null) {
            params[match[1]] = decodeURIComponent(match[2]);
          }
          return params;
        };

        const params = extractParams(url);
        const access_token = params.access_token;
        const refresh_token = params.refresh_token;



        if (access_token && refresh_token) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });
          
          if (sessionError) {
            console.error('Session Error:', sessionError.message);
            throw sessionError;
          }
          
          router.replace('/');
        } else {

          Alert.alert('Login Error', 'Failed to get authentication tokens from the server.');
        }
      }
    } catch (error: any) {
      console.error('Full Login Error:', error);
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
