import { useLocalSearchParams, useRouter } from 'expo-router';
import IMP from 'iamport-react-native';
import React from 'react';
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

  const userCode = process.env.EXPO_PUBLIC_PORTONE_USER_CODE || 'iamport';

  const onCallback = (response: any) => {
    // Navigate back to purchase screen with result
    // response.imp_success or response.error_msg
    const success = response.imp_success === 'true' || response.success === true;
    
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
        router.replace({
            pathname: `/purchase/callback`,
            params: { 
                status: 'failure', 
                error_msg: response.error_msg,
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
    amount: params.amount,
    merchant_uid: params.merchant_uid,
    buyer_name: params.buyer_name,
    buyer_tel: params.buyer_tel,
    buyer_email: params.buyer_email,
    buyer_addr: params.buyer_addr,
    buyer_postcode: params.buyer_postcode || '',
    app_scheme: params.app_scheme || 'artis',
    escrow: false,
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
