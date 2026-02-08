import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Alert, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ProfileScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const { user, profile, isArtist, signOut, refreshProfile } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/(auth)/login');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const toggleRole = async () => {
    // This is a MOCK helper to switch roles for testing/demo
    const newRole = isArtist ? 'collector' : 'artist';
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', user?.id);
      
      if (error) throw error;
      await refreshProfile();
      Alert.alert('Role Changed', `You are now a ${newRole}.`);
    } catch (error: any) {
      Alert.alert('Error', 'Wait! Make sure you have a profiles table with a role column in Supabase.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={[styles.avatarPlaceholder, { backgroundColor: theme.secondary }]}>
          <Ionicons name="person" size={40} color={theme.icon} />
        </View>
        <Text style={[styles.email, { color: theme.text }]}>{user?.email}</Text>
        <TouchableOpacity onPress={toggleRole}>
          <Text style={[styles.role, { color: theme.muted }]}>
            {profile?.role === 'artist' ? 'Artist Member' : 'Collector Member'} (Tap to switch)
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        {isArtist && (
          <TouchableOpacity 
            style={[styles.menuItem, { borderBottomColor: theme.border }]}
            onPress={() => router.push('/artist/upload')}
          >
            <Ionicons name="cloud-upload-outline" size={24} color={theme.tint} />
            <Text style={[styles.menuText, { color: theme.tint }]}>Upload Artwork</Text>
            <Ionicons name="chevron-forward" size={20} color={theme.muted} />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.menuItem, { borderBottomColor: theme.border }]}>
          <Ionicons name="heart-outline" size={24} color={theme.text} />
          <Text style={[styles.menuText, { color: theme.text }]}>Wishlist</Text>
          <Ionicons name="chevron-forward" size={20} color={theme.muted} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { borderBottomColor: theme.border }]}>
          <Ionicons name="receipt-outline" size={24} color={theme.text} />
          <Text style={[styles.menuText, { color: theme.text }]}>Orders</Text>
          <Ionicons name="chevron-forward" size={20} color={theme.muted} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { borderBottomColor: theme.border }]}>
          <Ionicons name="settings-outline" size={24} color={theme.text} />
          <Text style={[styles.menuText, { color: theme.text }]}>Settings</Text>
          <Ionicons name="chevron-forward" size={20} color={theme.muted} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={[styles.signOutButton, { borderColor: theme.border }]} 
        onPress={handleSignOut}
      >
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  email: {
    fontSize: 20,
    fontWeight: '700',
  },
  role: {
    fontSize: 14,
    marginTop: 4,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 24,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 16,
  },
  signOutButton: {
    margin: 24,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
  },
  signOutText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
  },
});
