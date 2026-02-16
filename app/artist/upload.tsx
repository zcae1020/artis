import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ArtistUploadScreen() {
  const { width } = useWindowDimensions();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const { user, isArtist } = useAuth();
  const router = useRouter();
  const { edit: editId } = useLocalSearchParams<{ edit?: string }>();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!editId);

  useEffect(() => {
    if (editId) {
      fetchProductForEdit();
    }
  }, [editId]);

  const fetchProductForEdit = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', editId)
        .single();

      if (error) throw error;
      if (data) {
        setTitle(data.title);
        setDescription(data.description || '');
        setPrice(data.price.toString());
        setImage(data.image_url);
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load artwork details: ' + error.message);
      router.back();
    } finally {
      setInitialLoading(false);
    }
  };

  // Web optimization: show sidebar-like layout on wide screens
  const isWebLarge = Platform.OS === 'web' && width > 768;

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], // Use array of strings as per new API
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleUpload = async () => {
    if (!image || !title || !price) {
      Alert.alert('Error', 'Please fill in all required fields and select an image.');
      return;
    }

      setUploading(true);
      try {
        if (!user?.id) {
          throw new Error('User session not found. Please log in again.');
        }

        let finalImageUrl = image;

        // Only upload if it's a new local image (not a URL)
        if (image && !image.startsWith('http')) {
          console.log('Starting upload for new image:', image);
          
          const fileName = `${user?.id}/${Date.now()}.jpg`;
          let fileData: any;

          if (Platform.OS === 'web') {
            const response = await fetch(image);
            fileData = await response.blob();
          } else {
            const response = await fetch(image);
            fileData = await response.arrayBuffer();
          }

          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('products')
            .upload(fileName, fileData, {
              contentType: 'image/jpeg',
              cacheControl: '3600',
              upsert: false,
            });

          if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

          const { data: { publicUrl } } = supabase.storage
            .from('products')
            .getPublicUrl(fileName);
          
          finalImageUrl = publicUrl;
        }

        if (editId) {
          // Update existing
          const { error: dbError } = await supabase
            .from('products')
            .update({
              title,
              description: description || null,
              price: parseFloat(price),
              image_url: finalImageUrl,
            })
            .eq('id', editId);

          if (dbError) throw new Error(`Update error: ${dbError.message}`);
          Alert.alert('Success', 'Your artwork has been updated!');
        } else {
          // Insert new
          const { error: dbError } = await supabase.from('products').insert({
            title,
            description: description || null,
            price: parseFloat(price),
            image_url: finalImageUrl,
            artist_id: user?.id,
          });

          if (dbError) throw new Error(`Database error: ${dbError.message}`);
          Alert.alert('Success', 'Your artwork has been published!');
        }
        
        router.back();
      } catch (error: any) {
        console.error('Upload error:', error);
        Alert.alert('Error', error.message || 'Failed to save artwork. Please try again.');
      } finally {
        setUploading(false);
      }
  };

  if (initialLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
      </View>
    );
  }

  if (!isArtist) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Access Denied. You are not an artist.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={{ color: theme.tint }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {editId ? 'Edit Artwork' : 'Upload Artwork'}
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={isWebLarge ? styles.webLayout : styles.mobileLayout}>
        {/* Image Picker Section */}
        <View style={[styles.imageSection, isWebLarge && styles.webLateralSection]}>
          <TouchableOpacity 
            style={[styles.imagePlaceholder, { backgroundColor: theme.secondary, borderColor: theme.border }]} 
            onPress={pickImage}
          >
            {image ? (
              <Image source={{ uri: image }} style={styles.previewImage} />
            ) : (
              <View style={styles.placeholderContent}>
                <Ionicons name="cloud-upload-outline" size={48} color={theme.muted} />
                <Text style={[styles.placeholderText, { color: theme.muted }]}>
                  Click to upload high-quality artwork
                </Text>
                <Text style={[styles.placeholderSubtext, { color: theme.muted }]}>
                  (PNG, JPG up to 10MB)
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Form Section */}
        <View style={[styles.formSection, isWebLarge && styles.webLateralSection]}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Title *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.secondary, color: theme.text, borderColor: theme.border }]}
              placeholder="Give your artwork a name"
              placeholderTextColor={theme.muted}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Description</Text>
            <TextInput
              style={[
                styles.input, 
                styles.textArea, 
                { backgroundColor: theme.secondary, color: theme.text, borderColor: theme.border }
              ]}
              placeholder="Describe the story behind this piece..."
              placeholderTextColor={theme.muted}
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Price (KRW) *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.secondary, color: theme.text, borderColor: theme.border }]}
              placeholder="e.g. 500000"
              placeholderTextColor={theme.muted}
              keyboardType="number-pad"
              value={price}
              onChangeText={setPrice}
            />
          </View>

          <TouchableOpacity 
            style={[styles.submitButton, { backgroundColor: theme.text }]} 
            onPress={handleUpload}
            disabled={uploading}
          >
            {uploading ? (
              <ActivityIndicator color={theme.background} />
            ) : (
              <Text style={[styles.submitButtonText, { color: theme.background }]}>
                {editId ? 'Update Artwork' : 'Publish Artwork'}
              </Text>
            )}
          </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  mobileLayout: {
    padding: 24,
  },
  webLayout: {
    flexDirection: 'row',
    padding: 40,
    maxWidth: 1200,
    alignSelf: 'center',
    gap: 40,
  },
  webLateralSection: {
    flex: 1,
  },
  imageSection: {
    marginBottom: 24,
  },
  imagePlaceholder: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderContent: {
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
  },
  placeholderSubtext: {
    fontSize: 14,
    marginTop: 4,
  },
  formSection: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    height: 56,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  textArea: {
    height: 120,
    paddingTop: 16,
    textAlignVertical: 'top',
  },
  submitButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  backButton: {
    marginTop: 20,
    padding: 10,
  },
});
