import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/types';
import { Image as ExpoImage } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: WINDOW_WIDTH } = Dimensions.get('window');
const COLUMN_SPACING = 18;
const COLUMN_WIDTH = (WINDOW_WIDTH - COLUMN_SPACING * 3) / 2;

interface ProductWithRatio extends Product {
  aspectRatio?: number;
}

export default function ExhibitionScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const router = useRouter();

  const [products, setProducts] = useState<ProductWithRatio[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProducts = async (isRefreshing = false) => {
    if (!isRefreshing) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const productsWithRatio: ProductWithRatio[] = data || [];
      setProducts(productsWithRatio);
      
      productsWithRatio.forEach((product, index) => {
        Image.getSize(product.image_url, (width: number, height: number) => {
          setProducts(prev => {
            const next = [...prev];
            if (next[index]) {
              next[index] = { ...next[index], aspectRatio: width / height };
            }
            return next;
          });
        }, (err: any) => console.warn('Failed to get size for', product.image_url, err));
      });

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

  if (loading && !refreshing) {
    return (
      <View style={[styles.center, { backgroundColor: '#000' }]}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  const leftCol: ProductWithRatio[] = [];
  const rightCol: ProductWithRatio[] = [];
  let leftHeight = 0;
  let rightHeight = 0;

  products.forEach((item) => {
    const ratio = item.aspectRatio || 1;
    const itemHeight = COLUMN_WIDTH / ratio;
    
    if (leftHeight <= rightHeight) {
      leftCol.push(item);
      leftHeight += itemHeight + COLUMN_SPACING;
    } else {
      rightCol.push(item);
      rightHeight += itemHeight + COLUMN_SPACING;
    }
  });

  const renderItem = (item: ProductWithRatio) => (
    <TouchableOpacity
      key={item.id}
      onPress={() => router.push(`/product/${item.id}`)}
      activeOpacity={0.8}
    >
      <ExpoImage
        source={{ uri: item.image_url }}
        style={{ 
          width: '100%', 
          aspectRatio: item.aspectRatio || 1,
          backgroundColor: '#1a1a1a',
        }}
        contentFit="cover"
        transition={300}
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#000' }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: '#fff' }]}>Exhibition</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
        }
      >
        <View style={styles.masonryContainer}>
          <View style={styles.column}>
            {leftCol.map(renderItem)}
          </View>
          <View style={styles.column}>
            {rightCol.map(renderItem)}
          </View>
        </View>
      </ScrollView>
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
  header: {
    paddingHorizontal: COLUMN_SPACING,
    paddingVertical: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  scrollContent: {
    paddingHorizontal: COLUMN_SPACING,
    paddingBottom: COLUMN_SPACING,
  },
  masonryContainer: {
    flexDirection: 'row',
    gap: COLUMN_SPACING,
  },
  column: {
    flex: 1,
    gap: COLUMN_SPACING,
  },
});
