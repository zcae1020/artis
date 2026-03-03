import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PurchaseCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ 
    status?: string; 
    imp_uid?: string; 
    merchant_uid?: string; 
    error_msg?: string;
    product_id?: string;
    amount?: string;
    imp_success?: string;
    success?: string;
  }>();
  
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  
  const isDirectSuccess = params.imp_success === 'true' || params.success === 'true';
  const isRecoverySuccess = params.status === 'success' && !!params.merchant_uid;
  const isSuccess = isDirectSuccess || isRecoverySuccess;

  const [loading, setLoading] = useState(isSuccess);

  useEffect(() => {
    if (isSuccess) {
      recordOrder();
    } else {
      setLoading(false);
    }
  }, [params.imp_success, params.status, params.merchant_uid]);

  const recordOrder = async () => {
    try {
      setLoading(true);
      
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) {
        throw authError;
      }
      if (!user) {
        throw new Error('User not found. Please log in again.');
      }

      // Attempt to recover missing info from AsyncStorage if params are missing
      let productId = params.product_id;
      let amount = params.amount;

      if (!productId || !amount) {
        const storedStr = await AsyncStorage.getItem('PENDING_PAY_INFO');
        if (storedStr) {
          const stored = JSON.parse(storedStr);
          // Only use if merchant_uid matches or if params.merchant_uid is missing
          if (!params.merchant_uid || stored.merchant_uid === params.merchant_uid) {
            productId = productId || stored.product_id;
            amount = amount || stored.amount;
          }
        }
      }

      // Check for existing order
      if (params.merchant_uid) {
        const { data: existing, error: checkError } = await supabase
          .from('orders')
          .select('id')
          .eq('merchant_uid', params.merchant_uid)
          .maybeSingle();
        
        if (checkError) {
          // Silent error for check
        }

        if (existing) {
          await AsyncStorage.removeItem('PENDING_PAY_INFO'); // Clear storage
          setLoading(false);
          return;
        }
      }

      // 1. Create Order
      const orderPayload = {
        user_id: user.id,
        total_amount: Number(amount) || 0,
        status: 'completed',
        merchant_uid: params.merchant_uid || `mid_${Date.now()}`,
        payment_id: params.imp_uid === 'unknown_at_return' ? null : params.imp_uid,
      };

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert(orderPayload)
        .select()
        .single();

      if (orderError) {
        throw orderError;
      }

      // 2. Create Order Item
      if (productId && order) {
        const itemPayload = {
          order_id: order.id,
          product_id: productId,
          quantity: 1,
          price_at_purchase: Number(amount) || 0,
        };
        
        const { error: itemError } = await supabase
          .from('order_items')
          .insert(itemPayload);

        if (itemError) {
          throw itemError;
        }
        
        // Final cleanup
        await AsyncStorage.removeItem('PENDING_PAY_INFO');
        Alert.alert('Success', 'Order successfully recorded!');
      } else {
        if (order) {
           Alert.alert('Success', 'Order created, but product details were missing.');
           await AsyncStorage.removeItem('PENDING_PAY_INFO');
        }
      }
    } catch (error: any) {
      Alert.alert('Order Error', error.message || 'Failed to record your order.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
        <Text style={[styles.loadingText, { color: theme.text }]}>Finalizing order...</Text>
        <Text style={{ color: theme.muted, marginTop: 8, fontSize: 12 }}>ID: {params.merchant_uid}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: isSuccess ? '#4CAF5020' : '#F4433620' }]}>
          <Ionicons 
            name={isSuccess ? "checkmark-circle" : "close-circle"} 
            size={80} 
            color={isSuccess ? "#4CAF50" : "#F44336"} 
          />
        </View>

        <Text style={[styles.title, { color: theme.text }]}>
          {isSuccess ? 'Payment Successful!' : 'Payment Failed'}
        </Text>
        
        <Text style={[styles.message, { color: theme.muted }]}>
          {isSuccess 
            ? 'Your purchase has been completed successfully.' 
            : params.error_msg || 'An error occurred during the payment process.'}
        </Text>

        {!isSuccess && (
           <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.secondary, marginBottom: 12 }]}
            onPress={() => recordOrder()}
          >
            <Text style={[styles.buttonText, { color: theme.text, fontSize: 14 }]}>Retry Recording Order</Text>
          </TouchableOpacity>
        )}

        {isSuccess && (
          <View style={[styles.infoBox, { backgroundColor: theme.secondary }]}>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.muted }]}>Order ID</Text>
              <Text style={[styles.infoValue, { color: theme.text }]}>{params.merchant_uid}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.muted }]}>Transaction ID</Text>
              <Text style={[styles.infoValue, { color: theme.text }]}>{params.imp_uid}</Text>
            </View>
          </View>
        )}

        <TouchableOpacity 
          style={[styles.button, { backgroundColor: theme.tint }]}
          onPress={() => router.replace('/orders')}
        >
          <Text style={[styles.buttonText, { color: theme.background }]}>
            {isSuccess ? 'View My Orders' : 'Back to Home'}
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  infoBox: {
    width: '100%',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    width: '100%',
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
  },
});
