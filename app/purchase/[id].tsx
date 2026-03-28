import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/types';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PurchaseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [detailAddress, setDetailAddress] = useState('');
  const [zipCode, setZipCode] = useState(''); // Added zip code state
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'transfer' | 'kakao'>('card');

  useFocusEffect(
    useCallback(() => {
      if (id) {
        fetchSavedAddresses();
      }
    }, [id])
  );

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      
      if (data && data.is_sold_out) {
        Alert.alert('품절된 상품', '이미 판매된 작품입니다.');
        router.back();
        return;
      }

      setProduct(data);
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      if (!id) setLoading(false); // Only stop loading if we don't need address
    }
  };

  const fetchSavedAddresses = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('shipping_addresses')
        .select('*')
        .order('is_default', { ascending: false });

      if (error) throw error;
      setSavedAddresses(data || []);

      // Pre-fill with default address if available
      if (data && data.length > 0) {
        const defaultAddr = data[0];
        setName(defaultAddr.recipient_name);
        setPhone(defaultAddr.phone_number);
        setAddress(defaultAddr.address);
        setDetailAddress(defaultAddr.detail_address);
        setZipCode(defaultAddr.zip_code);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectAddress = (addr: any) => {
    setName(addr.recipient_name);
    setPhone(addr.phone_number);
    setAddress(addr.address);
    setDetailAddress(addr.detail_address);
    setZipCode(addr.zip_code);
  };

  const handlePayment = async () => {
    if (!name || !phone || !address || !product) {
      Alert.alert('Missing Information', 'Please fill in all delivery details.');
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      Alert.alert('Authentication Required', 'Please log in to continue.');
      return;
    }

    // Prepare Portone Payment Data
    const merchant_uid = `mid_${Date.now()}`;
    const pg = paymentMethod === 'kakao' ? 'kakaopay' : 'html5_inicis';
    const pay_method = paymentMethod === 'transfer' ? 'trans' : 'card';

    router.push({
      pathname: '/payment',
      params: {
        pg,
        pay_method,
        name: product.title,
        amount: product.price.toString(),
        merchant_uid,
        buyer_name: name,
        buyer_tel: phone,
        buyer_email: user.email || '',
        buyer_addr: `${address} ${detailAddress}`,
        buyer_postcode: zipCode,
        app_scheme: 'artis',
        product_id: product.id,
      }
    });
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
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
            <Ionicons name="chevron-back" size={24} color={theme.text} />
            <Text style={[styles.headerTitle, { color: theme.text }]}>Checkout</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Product Summary */}
          <Section title="Order Summary" theme={theme}>
            <View style={styles.productRow}>
              <Image source={{ uri: product.image_url }} style={styles.productThumb} />
              <View style={styles.productInfo}>
                <Text style={[styles.productTitle, { color: theme.text }]} numberOfLines={1}>{product.title}</Text>
                <Text style={[styles.productPrice, { color: theme.tint }]}>₩ {product.price.toLocaleString()}</Text>
              </View>
            </View>
          </Section>

          {/* Delivery Information */}
          <Section title="Delivery Details" theme={theme}>
            {savedAddresses.length > 0 && (
              <View style={styles.addressSelector}>
                <Text style={[styles.selectorLabel, { color: theme.muted }]}>Choose Saved Address</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.savedScroll}>
                  {savedAddresses.map((addr) => (
                    <TouchableOpacity 
                      key={addr.id} 
                      style={[
                        styles.addrMiniCard, 
                        { backgroundColor: theme.secondary, borderColor: address === addr.address ? theme.tint : theme.border }
                      ]}
                      onPress={() => selectAddress(addr)}
                    >
                      <Text style={[styles.miniAddrName, { color: theme.text }]} numberOfLines={1}>{addr.address_name}</Text>
                      <Text style={[styles.miniRecipient, { color: theme.muted }]} numberOfLines={1}>{addr.recipient_name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            <CustomInput 
              label="Recipient Name" 
              placeholder="Enter full name" 
              value={name} 
              onChangeText={setName} 
              theme={theme} 
            />
            <CustomInput 
              label="Phone Number" 
              placeholder="010-0000-0000" 
              keyboardType="phone-pad"
              value={phone} 
              onChangeText={setPhone} 
              theme={theme} 
            />
            <CustomInput 
              label="Zip Code" 
              placeholder="00000" 
              keyboardType="numeric"
              value={zipCode} 
              onChangeText={setZipCode} 
              theme={theme} 
            />
            <CustomInput 
              label="Shipping Address" 
              placeholder="Street address" 
              value={address} 
              onChangeText={setAddress} 
              theme={theme} 
            />
            <CustomInput 
              label="Detail Address (Optional)" 
              placeholder="Apartment, suite, etc." 
              value={detailAddress} 
              onChangeText={setDetailAddress} 
              theme={theme} 
            />
          </Section>

          {/* Payment Method */}
          <Section title="Payment Method" theme={theme}>
            <View style={styles.paymentGrid}>
              <PaymentOption 
                id="card" 
                label="Credit Card" 
                icon="card-outline" 
                selected={paymentMethod === 'card'} 
                onSelect={() => setPaymentMethod('card')}
                theme={theme}
              />
              <PaymentOption 
                id="transfer" 
                label="Bank Transfer" 
                icon="swap-horizontal-outline" 
                selected={paymentMethod === 'transfer'} 
                onSelect={() => setPaymentMethod('transfer')}
                theme={theme}
              />
              <PaymentOption 
                id="kakao" 
                label="KakaoPay" 
                icon="chatbubble-outline" 
                selected={paymentMethod === 'kakao'} 
                onSelect={() => setPaymentMethod('kakao')}
                theme={theme}
              />
            </View>
          </Section>

          {/* Price Breakdown */}
          <View style={[styles.summaryBox, { backgroundColor: theme.secondary }]}>
             <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: theme.muted }]}>Subtotal</Text>
                <Text style={[styles.summaryValue, { color: theme.text }]}>₩ {product.price.toLocaleString()}</Text>
             </View>
             <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: theme.muted }]}>Shipping</Text>
                <Text style={[styles.summaryValue, { color: theme.text }]}>Free</Text>
             </View>
             <View style={[styles.summaryDivider, { backgroundColor: theme.border }]} />
             <View style={styles.summaryRow}>
                <Text style={[styles.totalLabel, { color: theme.text }]}>Total</Text>
                <Text style={[styles.totalValue, { color: theme.tint }]}>₩ {product.price.toLocaleString()}</Text>
             </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.payButton, { backgroundColor: theme.tint, opacity: purchaseLoading ? 0.7 : 1 }]}
            onPress={handlePayment}
            disabled={purchaseLoading}
          >
            {purchaseLoading ? (
              <ActivityIndicator color={theme.background} />
            ) : (
              <Text style={[styles.payButtonText, { color: theme.background }]}>Pay ₩ {product.price.toLocaleString()}</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const Section = ({ title, children, theme }: any) => (
  <View style={styles.section}>
    <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>
    {children}
  </View>
);

const CustomInput = ({ label, theme, ...props }: any) => (
  <View style={styles.inputGroup}>
    <Text style={[styles.inputLabel, { color: theme.muted }]}>{label}</Text>
    <TextInput 
      style={[styles.input, { backgroundColor: theme.secondary, color: theme.text, borderColor: theme.border }]} 
      placeholderTextColor={theme.muted + '80'}
      {...props} 
    />
  </View>
);

const PaymentOption = ({ id, label, icon, selected, onSelect, theme }: any) => (
  <TouchableOpacity 
    style={[
      styles.paymentOption, 
      { backgroundColor: theme.secondary, borderColor: selected ? theme.tint : theme.border }
    ]}
    onPress={onSelect}
  >
    <Ionicons name={icon} size={24} color={selected ? theme.tint : theme.muted} />
    <Text style={[styles.paymentLabel, { color: selected ? theme.tint : theme.text }]}>{label}</Text>
  </TouchableOpacity>
);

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
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginLeft: 10,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productThumb: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },
  productInfo: {
    marginLeft: 16,
    flex: 1,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  paymentGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentOption: {
    flex: 1,
    height: 90,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  paymentLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  summaryBox: {
    borderRadius: 24,
    padding: 24,
    marginTop: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  summaryDivider: {
    height: 1,
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  footer: {
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 10 : 24,
  },
  payButton: {
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  payButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  addressSelector: {
    marginBottom: 24,
  },
  selectorLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
  },
  savedScroll: {
    gap: 12,
    paddingRight: 20,
  },
  addrMiniCard: {
    width: 140,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
  },
  miniAddrName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  miniRecipient: {
    fontSize: 12,
  },
});
