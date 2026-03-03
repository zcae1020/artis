import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import IMP from 'iamport-react-native';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export default function PaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    pg: string;
    pay_method: string;
    name: string;
    amount: string;
    merchant_uid: string;
    buyer_name: string;
    buyer_tel: string;
    buyer_email: string;
    buyer_addr: string;
    buyer_postcode: string;
    app_scheme: string;
    product_id: string;
  }>();

  useEffect(() => {
    // Save context for recovery BEFORE starting payment
    const saveContext = async () => {
      try {
        const context = {
          merchant_uid: params.merchant_uid,
          product_id: params.product_id,
          amount: params.amount,
          timestamp: Date.now()
        };
        await AsyncStorage.setItem('PENDING_PAY_INFO', JSON.stringify(context));
      } catch (e) {
        // Silent error
      }
    };
    saveContext();
  }, [params.merchant_uid]);

  const userCode = process.env.EXPO_PUBLIC_PORTONE_USER_CODE || 'iamport';

  const onCallback = (response: any) => {
    const isImpSuccess = response.imp_success === true || response.imp_success === 'true';
    const isSuccess = response.success === true || response.success === 'true';
    const success = isImpSuccess || isSuccess;
    
    if (success) {
      router.replace({
        pathname: `/purchase/callback`,
        params: { 
            status: 'success', 
            imp_uid: response.imp_uid, 
            merchant_uid: response.merchant_uid,
            product_id: params.product_id,
            amount: params.amount
        }
      });
    } else {
        const errorMsg = response.error_msg || response.message || 'Cancelled';
        router.replace({
            pathname: `/purchase/callback`,
            params: { 
                status: 'failure', 
                error_msg: errorMsg,
                product_id: params.product_id,
                amount: params.amount
            }
        });
    }
  };

  const data = {
    pg: params.pg,
    pay_method: params.pay_method,
    name: params.name,
    amount: Number(params.amount) || 0, // MUST BE A NUMBER
    merchant_uid: params.merchant_uid,
    buyer_name: params.buyer_name,
    buyer_tel: params.buyer_tel,
    buyer_email: params.buyer_email,
    buyer_addr: params.buyer_addr,
    buyer_postcode: params.buyer_postcode || '',
    app_scheme: 'artis',
    escrow: false,
    // Using standard PortOne URL to trigger internal bridge callback
    m_redirect_url: 'https://service.iamport.kr/payments/success', 
  };

  return (
    <IMP.Payment
      userCode={userCode}
      loading={<LoadingView />}
      data={data}
      callback={onCallback}
    />
  );
}

function LoadingView() {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#000" />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
