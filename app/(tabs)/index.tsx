import { ProductCard } from '@/components/ProductCard';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/types';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function GalleryScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
   const { user } = useAuth();
   const { width } = useWindowDimensions();
   const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Calculate dynamic columns: minimum 160px width per card
  const numColumns = Math.max(2, Math.floor(width / 180));
  // Unique key for FlatList to handle dynamic numColumns changes
  const flatListKey = `gallery-grid-${numColumns}`;

  const fetchProducts = async (isRefreshing = false) => {
    if (!isRefreshing) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          artist_profile:profiles(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts(true);
  };

  const renderHeader = () => (
    <View style={styles.headerSection}>
      <Text style={[styles.greeting, { color: theme.muted }]}>Discover Original Art</Text>
      <View style={styles.titleRow}>
        <Text style={[styles.userName, { color: theme.text }]}>The Gallery</Text>
        <TouchableOpacity style={[styles.filterButton, { backgroundColor: theme.secondary }]}>
          <Ionicons name="options-outline" size={20} color={theme.text} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Ionicons name="color-palette-outline" size={80} color={theme.border} />
      <Text style={[styles.emptyTitle, { color: theme.text }]}>No Artworks Yet</Text>
      <Text style={[styles.emptySubtitle, { color: theme.muted }]}>
        The gallery is currently undergoing a private curation. Check back soon for exclusive pieces.
      </Text>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: theme.tint }]}
        onPress={onRefresh}
      >
        <Text style={[styles.actionButtonText, { color: theme.background }]}>Refresh Gallery</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        key={flatListKey}
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={(p) => router.push(`/product/${p.id}`)}
          />
        )}
        numColumns={numColumns}
        columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
        contentContainerStyle={styles.scrollContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.tint} />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  headerSection: {
    marginBottom: 24,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  greeting: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userName: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -1.5,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  columnWrapper: {
    justifyContent: 'flex-start',
    gap: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 32,
    borderColor: '#E5E5E5',
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 24,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 40,
    lineHeight: 22,
  },
  actionButton: {
    height: 56,
    paddingHorizontal: 32,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
