import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCart } from '@/hooks/useCart';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CartScreen() {
  const router = useRouter();
  const colorScheme = (useColorScheme() ?? 'light') as 'light' | 'dark';
  const colors = Colors[colorScheme];
  const { cart, removeFromCart, totalPrice } = useCart();

  const renderItem = ({ item }: { item: any }) => (
    <View style={[styles.itemCard, { borderBottomColor: colors.border }]}>
      <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
      <View style={styles.itemInfo}>
        <View style={styles.itemHeader}>
          <View>
            <Text style={[styles.itemTitle, { color: colors.text }]}>{item.title}</Text>
            <Text style={[styles.itemArtist, { color: colors.muted }]}>{item.artist}</Text>
          </View>
          <TouchableOpacity onPress={() => removeFromCart(item.id)}>
            <Ionicons name="trash-outline" size={20} color={colors.muted} />
          </TouchableOpacity>
        </View>
        <View style={styles.itemFooter}>
          <Text style={[styles.itemQuantity, { color: colors.text }]}>수량: {item.quantity}</Text>
          <Text style={[styles.itemPrice, { color: colors.text }]}>
            ₩{(item.price * item.quantity).toLocaleString()}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>SHOPPING BAG</Text>
      </View>

      {cart.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="bag-outline" size={64} color={colors.border} />
          <Text style={[styles.emptyText, { color: colors.muted }]}>장바구니가 비어있습니다.</Text>
          <TouchableOpacity 
            style={[styles.continueButton, { backgroundColor: colors.text }]} 
            onPress={() => router.push('/(tabs)')}
          >
            <Text style={[styles.continueText, { color: colors.background }]}>그림 둘러보기</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
          />
          <View style={[styles.checkoutContainer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { color: colors.muted }]}>Total Amount</Text>
              <Text style={[styles.totalPrice, { color: colors.text }]}>₩{totalPrice.toLocaleString()}</Text>
            </View>
            <TouchableOpacity 
              style={[styles.checkoutButton, { backgroundColor: colors.text }]} 
              onPress={() => router.push('/checkout')}
            >
              <Text style={[styles.checkoutText, { color: colors.background }]}>결제하기</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 60,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
  },
  listContent: {
    padding: 24,
  },
  itemCard: {
    flexDirection: 'row',
    paddingVertical: 20,
    borderBottomWidth: 1,
    gap: 16,
  },
  itemImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  itemArtist: {
    fontSize: 14,
    marginTop: 2,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  itemQuantity: {
    fontSize: 14,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    marginBottom: 24,
  },
  continueButton: {
    paddingHorizontal: 32,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueText: {
    fontWeight: '600',
  },
  checkoutContainer: {
    padding: 24,
    borderTopWidth: 1,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 16,
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: '800',
  },
  checkoutButton: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkoutText: {
    fontSize: 18,
    fontWeight: '700',
  },
});
