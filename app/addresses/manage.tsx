
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ManageAddressScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);
  
  // Form states
  const [addressName, setAddressName] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [address, setAddress] = useState('');
  const [detailAddress, setDetailAddress] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    if (id) {
      fetchAddress();
    }
  }, [id]);

  const fetchAddress = async () => {
    try {
      const { data, error } = await supabase
        .from('shipping_addresses')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (data) {
        setAddressName(data.address_name);
        setRecipientName(data.recipient_name);
        setPhone(data.phone_number);
        setZipCode(data.zip_code);
        setAddress(data.address);
        setDetailAddress(data.detail_address);
        setIsDefault(data.is_default);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load address details.');
      router.back();
    } finally {
      setFetching(false);
    }
  };

  const handleSave = async () => {
    if (!addressName || !recipientName || !phone || !address) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const addressData = {
        user_id: user.id,
        address_name: addressName,
        recipient_name: recipientName,
        phone_number: phone,
        zip_code: zipCode,
        address: address,
        detail_address: detailAddress,
        is_default: isDefault,
      };

      if (isDefault) {
        // If this is set to default, unset others first (optional depending on DB triggers)
        await supabase
          .from('shipping_addresses')
          .update({ is_default: false })
          .eq('user_id', user.id);
      }

      const { error } = id 
        ? await supabase.from('shipping_addresses').update(addressData).eq('id', id)
        : await supabase.from('shipping_addresses').insert([addressData]);

      if (error) throw error;

      Alert.alert('Success', `Address ${id ? 'updated' : 'saved'} successfully.`);
      router.back();
    } catch (error: any) {
      console.error('Save error:', error);
      Alert.alert('Error', error.message || 'Failed to save address.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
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
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="close" size={28} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>
            {id ? 'Edit Address' : 'New Address'}
          </Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <CustomInput 
            label="Address Name (e.g., Home, Work)" 
            placeholder="My Home" 
            value={addressName} 
            onChangeText={setAddressName} 
            theme={theme} 
          />
          <CustomInput 
            label="Recipient Name" 
            placeholder="John Doe" 
            value={recipientName} 
            onChangeText={setRecipientName} 
            theme={theme} 
          />
          <CustomInput 
            label="Phone Number" 
            placeholder="010-1234-5678" 
            keyboardType="phone-pad"
            value={phone} 
            onChangeText={setPhone} 
            theme={theme} 
          />
          
          <View style={styles.zipRow}>
            <View style={{ flex: 1 }}>
              <CustomInput 
                label="Postcode" 
                placeholder="00000" 
                keyboardType="numeric"
                value={zipCode} 
                onChangeText={setZipCode} 
                theme={theme} 
              />
            </View>
            {/* You could add a postcode search button here */}
          </View>

          <CustomInput 
            label="Address" 
            placeholder="Street address" 
            value={address} 
            onChangeText={setAddress} 
            theme={theme} 
          />
          <CustomInput 
            label="Detail Address" 
            placeholder="Building, Apartment, Room number" 
            value={detailAddress} 
            onChangeText={setDetailAddress} 
            theme={theme} 
          />

          <View style={[styles.switchRow, { borderBottomColor: theme.border }]}>
            <View>
              <Text style={[styles.switchLabel, { color: theme.text }]}>Set as Default</Text>
              <Text style={[styles.switchSub, { color: theme.muted }]}>Use this as your primary address</Text>
            </View>
            <Switch 
              value={isDefault} 
              onValueChange={setIsDefault}
              trackColor={{ false: theme.secondary, true: theme.tint }}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.saveButton, { backgroundColor: theme.tint, opacity: loading ? 0.7 : 1 }]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={theme.background} />
            ) : (
              <Text style={[styles.saveButtonText, { color: theme.background }]}>
                {id ? 'Update Address' : 'Save Address'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 24,
  },
  inputGroup: {
    marginBottom: 20,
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
  zipRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-end',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    marginTop: 10,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  switchSub: {
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 10 : 24,
  },
  saveButton: {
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
  saveButtonText: {
    fontSize: 18,
    fontWeight: '800',
  },
});
