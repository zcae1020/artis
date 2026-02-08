import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCart } from '@/hooks/useCart';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function CheckoutScreen() {
  const router = useRouter();
  const colorScheme = (useColorScheme() ?? 'light') as 'light' | 'dark';
  const colors = Colors[colorScheme];
  const { cart, totalPrice, clearCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = () => {
    setIsProcessing(true);
    // Mock payment delay
    setTimeout(() => {
      setIsProcessing(false);
      alert('결제가 완료되었습니다! 작가님께 전달 드릴게요.');
      clearCart();
      router.replace('/(tabs)');
    }, 2000);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>배송 정보</Text>
          <View style={[styles.inputGroup, { borderColor: colors.border }]}>
            <TextInput 
              placeholder="수령인 성함" 
              placeholderTextColor={colors.muted}
              style={[styles.input, { color: colors.text }]}
            />
          </View>
          <View style={[styles.inputGroup, { borderColor: colors.border }]}>
            <TextInput 
              placeholder="연락처" 
              placeholderTextColor={colors.muted}
              style={[styles.input, { color: colors.text }]}
              keyboardType="phone-pad"
            />
          </View>
          <View style={[styles.inputGroup, { borderColor: colors.border }]}>
            <TextInput 
              placeholder="배송지 주소" 
              placeholderTextColor={colors.muted}
              style={[styles.input, { color: colors.text }]}
              multiline
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>주문 요약</Text>
          {cart.map((item) => (
            <View key={item.id} style={styles.summaryItem}>
              <Text style={[styles.itemLabel, { color: colors.text }]}>{item.title} x {item.quantity}</Text>
              <Text style={[styles.itemValue, { color: colors.text }]}>₩{(item.price * item.quantity).toLocaleString()}</Text>
            </View>
          ))}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>최종 결제 금액</Text>
            <Text style={[styles.totalValue, { color: colors.text }]}>₩{totalPrice.toLocaleString()}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>결제 방식</Text>
          <TouchableOpacity style={[styles.paymentOption, { borderColor: colors.text, borderWidth: 1 }]}>
            <Ionicons name="card" size={24} color={colors.text} />
            <Text style={[styles.paymentText, { color: colors.text }]}>신용/체크카드</Text>
            <Ionicons name="checkmark-circle" size={24} color={colors.text} style={styles.checkIcon} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.paymentOption, { borderColor: colors.border, borderWidth: 1, marginTop: 12 }]}>
            <Ionicons name="phone-portrait" size={24} color={colors.muted} />
            <Text style={[styles.paymentText, { color: colors.muted }]}>간편 결제 (카카오/네이버)</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity 
          style={[styles.payButton, { backgroundColor: colors.text }]} 
          onPress={handlePayment}
          disabled={isProcessing}
        >
          <Text style={[styles.payButtonText, { color: colors.background }]}>
            {isProcessing ? '처리 중...' : `₩${totalPrice.toLocaleString()} 결제하기`}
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
  scrollContent: {
    padding: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  inputGroup: {
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
    height: 52,
    justifyContent: 'center',
  },
  input: {
    fontSize: 15,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  itemLabel: {
    fontSize: 15,
  },
  itemValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '800',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '900',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  paymentText: {
    fontSize: 16,
    fontWeight: '600',
  },
  checkIcon: {
    marginLeft: 'auto',
  },
  footer: {
    padding: 24,
    borderTopWidth: 1,
  },
  payButton: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  payButtonText: {
    fontSize: 18,
    fontWeight: '700',
  },
});
