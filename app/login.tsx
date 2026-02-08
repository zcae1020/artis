import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const router = useRouter();
  const colorScheme = (useColorScheme() ?? 'light') as 'light' | 'dark';
  const colors = Colors[colorScheme];

  const handleLogin = (provider: string) => {
    console.log(`Logging in with ${provider}`);
    // Mock login success
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>ARTIS</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Premium Art Curating Platform
          </Text>
        </View>

        <View style={styles.imageContainer}>
          <View style={[styles.imagePlaceholder, { backgroundColor: colors.secondary }]}>
             <Ionicons name="color-palette-outline" size={80} color={colors.icon} />
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.loginButton, { backgroundColor: '#FEE500' }]} 
            onPress={() => handleLogin('Kakao')}
          >
            <Ionicons name="chatbubble" size={20} color="#3C1E1E" />
            <Text style={[styles.buttonText, { color: '#3C1E1E' }]}>카카오로 시작하기</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.loginButton, { backgroundColor: colors.text }]} 
            onPress={() => handleLogin('Google')}
          >
            <Ionicons name="logo-google" size={20} color={colors.background} />
            <Text style={[styles.buttonText, { color: colors.background }]}>Google로 시작하기</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={styles.guestButton}>
          <Text style={[styles.guestText, { color: colors.muted }]}>비회원으로 둘러보기</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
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
    marginBottom: 60,
  },
  title: {
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 8,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 8,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  imagePlaceholder: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    gap: 12,
  },
  loginButton: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  guestButton: {
    marginTop: 24,
    alignItems: 'center',
  },
  guestText: {
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});
