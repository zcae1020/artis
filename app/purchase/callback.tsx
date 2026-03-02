import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PurchaseCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ 
    status: string; 
    imp_uid?: string; 
    merchant_uid?: string; 
    error_msg?: string;
    product_id?: string;
    amount?: string;
  }>();
  
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const [loading, setLoading] = useState(params.status === 'success');

  useEffect(() => {
    if (params.status === 'success') {
      recordOrder();
    }
  }, []);

  const recordOrder = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found');

      // 1. Create Order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total_amount: Number(params.amount) || 0,
          status: 'completed',
          // payment_id: params.imp_uid, // Add this column to 'orders' table if you want to track payment IDs
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create Order Item
      if (params.product_id) {
        const { error: itemError } = await supabase
          .from('order_items')
          .insert({
            order_id: order.id,
            product_id: params.product_id,
            quantity: 1,
            price_at_purchase: Number(params.amount) || 0,
          });

        if (itemError) throw itemError;
      }
    } catch (error) {
      console.error('Error recording order:', error);
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = params.status === 'success';

  if (loading) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
        <Text style={[styles.loadingText, { color: theme.text }]}>Finalizing order...</Text>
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
          onPress={() => router.replace('/')}
        >
          <Text style={styles.buttonText}>
            {isSuccess ? 'Continue Shopping' : 'Back to Home'}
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
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
  },
});
