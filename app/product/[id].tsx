import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useWishlist } from '@/hooks/useWishlist';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/types';
import { Ionicons } from '@expo/vector-icons';
import { RichText } from '@/components/RichText';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const { width } = useWindowDimensions();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const { isInWishlist, toggleWishlist } = useWishlist();

  const isFavorite = product ? isInWishlist(product.id) : false;

  useEffect(() => {
    if (id) {
      fetchProductDetail();
    }
  }, [id]);

  const fetchProductDetail = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          artist_profile:profiles(*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setProduct(data);
    } catch (error) {
      console.error('Error fetching product detail:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Product not found.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        {/* Header with back button */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: 'rgba(255,255,255,0.9)' }]}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={24} color="#000" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.favoriteButton, { backgroundColor: 'rgba(255,255,255,0.9)' }]}
            onPress={() => product && toggleWishlist(product.id)}
          >
            <Ionicons 
              name={isFavorite ? "heart" : "heart-outline"} 
              size={24} 
              color={isFavorite ? "#FF3B30" : "#000"} 
            />
          </TouchableOpacity>
        </View>

        {/* Product Image */}
        <View style={[styles.imageContainer, { width }]}>
          <Image 
            source={{ uri: product.image_url }} 
            style={styles.image}
            resizeMode="cover"
          />
          {product.is_sold_out && (
            <View style={styles.soldOutBadgeLarge}>
              <Text style={styles.soldOutTextLarge}>SOLD OUT</Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.infoSection}>
          <View style={styles.artistRow}>
             {product.artist_profile?.avatar_url ? (
               <Image source={{ uri: product.artist_profile.avatar_url }} style={styles.artistAvatar} />
             ) : (
               <View style={[styles.artistAvatar, { backgroundColor: theme.secondary, justifyContent: 'center', alignItems: 'center' }]}>
                 <Ionicons name="person" size={16} color={theme.muted} />
               </View>
             )}
             <Text style={[styles.artistName, { color: theme.muted }]}>
               {product.artist_profile?.full_name || 'Anonymous Artist'}
             </Text>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>{product.title}</Text>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: theme.tint }]}>₩ {product.price.toLocaleString()}</Text>
            {product.is_sold_out && (
              <View style={[styles.inlineBadge, { backgroundColor: theme.secondary }]}>
                <Text style={[styles.inlineBadgeText, { color: theme.muted }]}>품절</Text>
              </View>
            )}
          </View>
          
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          
          <Text style={[styles.descriptionTitle, { color: theme.text }]}>About this artwork</Text>
          <RichText content={product.description || 'No description available for this piece.'} />
        </View>
      </ScrollView>

      {/* Fixed bottom Purchase Bar */}
      <View style={[styles.purchaseBar, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
        <View style={styles.priceContainer}>
           <Text style={[styles.priceLabel, { color: theme.muted }]}>Total Price</Text>
           <Text style={[styles.bottomPrice, { color: theme.text }]}>₩ {product.price.toLocaleString()}</Text>
        </View>
        <TouchableOpacity 
          style={[
            styles.buyButton, 
            { backgroundColor: product.is_sold_out ? theme.border : theme.tint }
          ]}
          onPress={() => !product.is_sold_out && router.push(`/purchase/${product.id}`)}
          disabled={product.is_sold_out}
        >
          <Text style={[styles.buyButtonText, { color: product.is_sold_out ? theme.muted : theme.background }]}>
            {product.is_sold_out ? '품절된 상품입니다' : '구매하기'}
          </Text>
        </TouchableOpacity>
      </View>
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
    paddingBottom: 100,
  },
  header: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginLeft: 'auto',
  },
  imageContainer: {
    height: 450,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  infoSection: {
    padding: 24,
  },
  artistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  artistAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 10,
  },
  artistName: {
    fontSize: 16,
    fontWeight: '500',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 24,
  },
  divider: {
    height: 1,
    width: '100%',
    marginBottom: 24,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  purchaseBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 20,
    borderTopWidth: 1,
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  bottomPrice: {
    fontSize: 20,
    fontWeight: '800',
  },
  buyButton: {
    backgroundColor: '#000',
    paddingHorizontal: 32,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  buyButtonText: {
    fontSize: 18,
    fontWeight: '700',
  },
  soldOutBadgeLarge: {
    position: 'absolute',
    top: '40%',
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  soldOutTextLarge: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  inlineBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  inlineBadgeText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
