import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function GalleryScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const { user } = useAuth();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerSection}>
          <Text style={[styles.greeting, { color: theme.muted }]}>Welcome back,</Text>
          <Text style={[styles.userName, { color: theme.text }]}>{user?.email?.split('@')[0] || 'Art Collector'}</Text>
        </View>

        <View style={styles.emptyState}>
          <Ionicons name="color-palette-outline" size={80} color={theme.border} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No Artworks Yet</Text>
          <Text style={[styles.emptySubtitle, { color: theme.muted }]}>
            The gallery is currently undergoing a private curation. Check back soon for exclusive pieces.
          </Text>
        </View>

        <TouchableOpacity style={[styles.actionButton, { backgroundColor: theme.tint }]}>
          <Text style={[styles.actionButtonText, { color: theme.background }]}>Explore Featured Artists</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  headerSection: {
    marginBottom: 40,
    marginTop: 20,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 24,
    borderColor: '#E5E5E5', // Hardcoded or dynamic?
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 20,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  actionButton: {
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
