import { PRODUCTS, Product } from '@/constants/MockData';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import { Dimensions, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 48) / 2;

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = (useColorScheme() ?? 'light') as 'light' | 'dark';
  const colors = Colors[colorScheme];

  const renderItem = ({ item }: { item: Product }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => router.push(`/product/${item.id}`)}
    >
      <Image 
        source={{ uri: item.imageUrl }} 
        style={[styles.image, { backgroundColor: colors.secondary }]} 
        contentFit="cover"
        transition={300}
      />
      <View style={styles.cardInfo}>
        <Text style={[styles.productTitle, { color: colors.text }]} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={[styles.artistName, { color: colors.muted }]} numberOfLines={1}>
          {item.artist}
        </Text>
        <Text style={[styles.price, { color: colors.text }]}>
          ₩{item.price.toLocaleString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>GALLERY</Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/cart')}>
          <Ionicons name="cart-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={PRODUCTS}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={[styles.welcomeText, { color: colors.text }]}>
              Discover Exceptional{'\n'}Original Artworks
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
  },
  listHeader: {
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },
  listContent: {
    padding: 24,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  card: {
    width: COLUMN_WIDTH,
  },
  image: {
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH * 1.3,
    borderRadius: 12,
  },
  cardInfo: {
    marginTop: 12,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  artistName: {
    fontSize: 14,
    marginTop: 2,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
  },
});
