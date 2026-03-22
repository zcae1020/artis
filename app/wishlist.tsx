import { ProductCard } from '@/components/ProductCard';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useWishlist } from '@/hooks/useWishlist';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/types';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WishlistScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const router = useRouter();
  const { wishlist, loading: wishlistLoading } = useWishlist();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!wishlistLoading) {
      fetchWishlistProducts();
    }
  }, [wishlist, wishlistLoading]);

  const fetchWishlistProducts = async () => {
    if (wishlist.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    try {
      const productIds = wishlist.map(item => item.product_id);
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          artist_profile:profiles(*)
        `)
        .in('id', productIds);

      if (error) throw error;
      
      // Sort products to match wishlist order or just use data
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching wishlist products:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: Product }) => (
    <View style={styles.cardWrapper}>
      <ProductCard 
        product={item} 
        onPress={(p) => router.push(`/product/${p.id}`)}
      />
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={28} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Wishlist</Text>
        <View style={{ width: 44 }} /> 
      </View>

      {loading || wishlistLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.tint} />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="heart-dislike-outline" size={64} color={theme.muted} />
          <Text style={[styles.emptyText, { color: theme.muted }]}>Your wishlist is empty</Text>
          <TouchableOpacity 
            style={[styles.exploreButton, { backgroundColor: theme.tint }]}
            onPress={() => router.replace('/')}
          >
            <Text style={[styles.exploreButtonText, { color: theme.background }]}>Explore Artworks</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  cardWrapper: {
    flex: 0.5,
    paddingHorizontal: 6,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  exploreButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
  },
  exploreButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
