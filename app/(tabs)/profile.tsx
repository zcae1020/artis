import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const { user, profile, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/(auth)/login');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  // toggleRole removed in favor of Admin Dashboard

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={[styles.avatarPlaceholder, { backgroundColor: theme.secondary }]}>
          {profile?.avatar_url ? (
            <Image source={{ uri: profile.avatar_url }} style={styles.fullAvatar} />
          ) : (
            <Ionicons name="person" size={40} color={theme.icon} />
          )}
        </View>
        <Text style={[styles.name, { color: theme.text }]}>
          {profile?.full_name || user?.email?.split('@')[0]}
        </Text>
        <Text style={[styles.role, { color: theme.muted }]}>
          {profile?.role ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1) : 'Loading...'}
        </Text>
        {profile?.bio && (
          <Text style={[styles.bio, { color: theme.text }]} numberOfLines={2}>
            {profile.bio}
          </Text>
        )}
        
        <TouchableOpacity 
          style={[styles.editButton, { backgroundColor: theme.secondary }]}
          onPress={() => router.push('/profile/edit')}
        >
          <Text style={[styles.editButtonText, { color: theme.text }]}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <TouchableOpacity 
          style={[styles.menuItem, { borderBottomColor: theme.border }]}
          onPress={() => router.push('/wishlist')}
        >
          <Ionicons name="heart-outline" size={24} color={theme.text} />
          <Text style={[styles.menuText, { color: theme.text }]}>Wishlist</Text>
          <Ionicons name="chevron-forward" size={20} color={theme.muted} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.menuItem, { borderBottomColor: theme.border }]}
          onPress={() => router.push('/addresses')}
        >
          <Ionicons name="location-outline" size={24} color={theme.text} />
          <Text style={[styles.menuText, { color: theme.text }]}>Shipping Addresses</Text>
          <Ionicons name="chevron-forward" size={20} color={theme.muted} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.menuItem, { borderBottomColor: theme.border }]}
          onPress={() => router.push('/orders')}
        >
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
    overflow: 'hidden',
  },
  fullAvatar: {
    width: '100%',
    height: '100%',
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.6,
    marginBottom: 12,
  },
  bio: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 20,
    lineHeight: 20,
  },
  editButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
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
