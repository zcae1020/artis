import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useWishlist } from '@/hooks/useWishlist';
import { Product } from '@/lib/types';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    ActivityIndicator,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

interface ProductCardProps {
  product: Product;
  onPress?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onPress }) => {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);
  const { isInWishlist, toggleWishlist } = useWishlist();
  
  const isFavorite = isInWishlist(product.id);

  const handleToggleFavorite = (e: any) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress?.(product)}
      activeOpacity={0.8}
    >
      <View style={[styles.imageContainer, { backgroundColor: theme.secondary }]}>
        {!imageLoaded && !imageError && (
          <View style={styles.imageOverlay}>
            <ActivityIndicator color={theme.tint} />
          </View>
        )}
        
        {imageError ? (
          <View style={styles.imageOverlay}>
            <Ionicons name="image-outline" size={32} color={theme.muted} />
            <Text style={{ fontSize: 10, color: theme.muted, marginTop: 4 }}>Load Error</Text>
          </View>
        ) : (
          <Image
            source={{ uri: product.image_url }}
            style={styles.image}
            resizeMode="cover"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
          />
        )}

        {product.is_sold_out && (
          <View style={styles.soldOutOverlay}>
            <View style={styles.soldOutBadge}>
              <Text style={styles.soldOutText}>품절</Text>
            </View>
          </View>
        )}
        
        <TouchableOpacity 
          style={[
            styles.favoriteButton, 
            isFavorite && { backgroundColor: 'white' }
          ]} 
          onPress={handleToggleFavorite}
          activeOpacity={0.7}
        >
          <Ionicons 
            name={isFavorite ? "heart" : "heart-outline"} 
            size={18} 
            color={isFavorite ? "#FF3B30" : "white"} 
          />
        </TouchableOpacity>
      </View>
      <View style={styles.infoContainer}>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
          {product.title}
        </Text>
        <Text style={[styles.price, { color: theme.tint }]}>
          ₩{product.price.toLocaleString()}
        </Text>
        {product.artist_profile && (
          <Text style={[styles.artist, { color: theme.muted }]} numberOfLines={1}>
            {product.artist_profile.full_name || 'Anonymous Artist'}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};



const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 20,
    maxWidth: '100%',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 0.85, // Slightly taller for art presentation
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#f0f0f0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  favoriteButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
    padding: 7,
  },
  infoContainer: {
    marginTop: 14,
    paddingHorizontal: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  artist: {
    fontSize: 12,
    marginTop: 3,
    fontWeight: '500',
    opacity: 0.6,
  },
  soldOutOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  soldOutBadge: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  soldOutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
});

