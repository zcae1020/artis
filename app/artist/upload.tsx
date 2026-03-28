import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState, useRef } from 'react';
import {
  RichEditor,
  RichToolbar,
  actions,
} from 'react-native-pell-rich-editor';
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
  Modal,
} from 'react-native';
import { RichText } from '@/components/RichText';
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
  const [isSoldOut, setIsSoldOut] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!editId);
  const [isPreview, setIsPreview] = useState(false);
  const [youtubeModalVisible, setYoutubeModalVisible] = useState(false);
  const [youtubeUrlInput, setYoutubeUrlInput] = useState('');
  const richText = useRef<RichEditor>(null);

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
        setIsSoldOut(!!data.is_sold_out);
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

  const pickDescriptionImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0].uri) {
        setUploading(true);
        const imageUri = result.assets[0].uri;
        const fileName = `${user?.id}/desc_${Date.now()}.jpg`;
        
        let fileData: any;
        if (Platform.OS === 'web') {
          const response = await fetch(imageUri);
          fileData = await response.blob();
        } else {
          const response = await fetch(imageUri);
          fileData = await response.arrayBuffer();
        }

        const { data, error: uploadError } = await supabase.storage
          .from('products')
          .upload(fileName, fileData, {
            contentType: 'image/jpeg',
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('products')
          .getPublicUrl(fileName);
        
        // Insert HTML image tag into editor
        const imgHtml = `<img src="${publicUrl}" style="width: 100%; border-radius: 12px; margin: 10px 0;" />`;
        if (Platform.OS === 'web') {
          setDescription((prev: string) => prev + imgHtml);
        } else {
          richText.current?.insertImage(publicUrl);
          setDescription((prev: string) => prev + imgHtml);
        }
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to upload description image: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const promptYouTube = () => {
    if (Platform.OS === 'web') {
      const url = window.prompt('Enter YouTube URL:');
      if (url) handleYouTubeUrl(url);
    } else {
      setYoutubeUrlInput('');
      setYoutubeModalVisible(true);
    }
  };

  const handleYouTubeUrl = (url: string) => {
    const videoIdMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]{11})/);
    if (videoIdMatch && videoIdMatch[1]) {
      const videoId = videoIdMatch[1];
      const iframeHtml = `<iframe src="https://www.youtube.com/embed/${videoId}" width="100%" height="auto" frameborder="0" allowfullscreen></iframe><p>&nbsp;</p>`;
      if (Platform.OS === 'web') {
        setDescription((prev: string) => prev + iframeHtml);
      } else {
        richText.current?.insertHTML(iframeHtml);
        setDescription((prev: string) => prev + iframeHtml);
      }
    } else {
      Alert.alert('Error', 'Invalid YouTube URL. Please make sure it is a valid link.');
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

        let finalDescriptionValue = description;
        if (Platform.OS !== 'web') {
          try {
            const latest = await richText.current?.getContentHtml();
            if (latest) finalDescriptionValue = latest;
          } catch (e) {
            console.warn('RichEditor getContentHtml failed, using state:', e);
          }
        }

        if (editId) {
          const cleanId = editId.trim();
          
          // Verify ownership for better error messages
          const { data: checkData } = await supabase
            .from('products')
            .select('artist_id')
            .eq('id', cleanId)
            .maybeSingle();
          
          if (!checkData) {
            throw new Error(`Artwork not found with ID: ${cleanId}`);
          }

          if (checkData.artist_id !== user?.id) {
            throw new Error(`Ownership Mismatch!\nYour ID: ${user?.id}\nOwner ID: ${checkData.artist_id}`);
          }

          const numericPrice = parseFloat(price.toString().replace(/,/g, ''));

          // Update existing
          const { data: updateData, error: dbError } = await supabase
            .from('products')
            .update({
              title,
              description: finalDescriptionValue || null,
              price: numericPrice,
              image_url: finalImageUrl,
              artist_id: user?.id,
              is_sold_out: isSoldOut,
            })
            .eq('id', cleanId)
            .select('id');

          if (dbError) throw dbError;
          
          if (!updateData || updateData.length === 0) {
            throw new Error('Update failed: 0 rows affected. This happens if the RLS UPDATE policy is missing or blocking this action even though you can see the product.');
          }
        } else {
          // Insert new
          const { error: dbError } = await supabase.from('products').insert({
            title,
            description: finalDescriptionValue || null,
            price: parseFloat(price),
            image_url: finalImageUrl,
            artist_id: user?.id,
            is_sold_out: isSoldOut,
          });

          if (dbError) throw dbError;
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
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: theme.text }]}>Description</Text>
              <View style={styles.tabButtons}>
                <TouchableOpacity 
                  onPress={() => setIsPreview(false)}
                  style={[styles.tabButton, !isPreview && { borderBottomColor: theme.tint }]}
                >
                  <Text style={[styles.tabButtonText, { color: !isPreview ? theme.text : theme.muted }]}>Write</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => setIsPreview(true)}
                  style={[styles.tabButton, isPreview && { borderBottomColor: theme.tint }]}
                >
                  <Text style={[styles.tabButtonText, { color: isPreview ? theme.text : theme.muted }]}>Preview</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            {!isPreview ? (
              <View style={[styles.editorContainer, { borderColor: theme.border }]}>
                {Platform.OS !== 'web' && (
                  <RichToolbar
                    editor={richText}
                    actions={[
                      actions.setBold,
                      actions.setItalic,
                      actions.insertBulletsList,
                      actions.insertOrderedList,
                      actions.insertLink,
                      actions.setStrikethrough,
                      actions.setUnderline,
                      actions.undo,
                      actions.redo,
                    ]}
                    style={[styles.richToolbar, { backgroundColor: theme.secondary }]}
                    iconTint={theme.text}
                    selectedIconTint={theme.tint}
                  />
                )}
                
                <View style={styles.toolbar}>
                  <TouchableOpacity 
                    style={[styles.helperButton, { backgroundColor: theme.secondary }]} 
                    onPress={pickDescriptionImage}
                  >
                    <Ionicons name="image-outline" size={18} color={theme.text} />
                    <Text style={[styles.helperButtonText, { color: theme.text }]}>Add Image</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.helperButton, { backgroundColor: theme.secondary }]} 
                    onPress={promptYouTube}
                  >
                    <Ionicons name="logo-youtube" size={18} color="#FF0000" />
                    <Text style={[styles.helperButtonText, { color: theme.text }]}>Add Video</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.editorScroll}>
                  {Platform.OS === 'web' ? (
                    <TextInput
                      style={[
                        styles.plainInput, 
                        { color: theme.text, backgroundColor: theme.secondary }
                      ]}
                      placeholder="Describe your artwork... (HTML icons above will insert tags)"
                      placeholderTextColor={theme.muted}
                      multiline
                      value={description}
                      onChangeText={setDescription}
                    />
                  ) : (
                    <RichEditor
                      ref={richText}
                      initialContentHTML={description}
                      onChange={setDescription}
                      placeholder="Describe your artwork with rich details..."
                      editorStyle={{
                        backgroundColor: theme.secondary,
                        color: theme.text,
                        placeholderColor: theme.muted,
                        contentCSSText: 'font-family: sans-serif; font-size: 16px;',
                      }}
                      style={styles.richEditor}
                      useContainer={false}
                    />
                  )}
                </ScrollView>
              </View>
            ) : (
              <View style={[styles.previewArea, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
                 <RichText content={description || '*No content to preview*'} />
              </View>
            )}
            <Text style={[styles.hintText, { color: theme.muted }]}>
              Tip: {Platform.OS === 'web' ? 'Type naturally. HTML tags will be rendered correctly.' : 'Use the professional toolbar above to format your description.'}
            </Text>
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

          {/* Sold Out Toggle */}
          {editId && (
            <View style={[styles.inputGroup, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: theme.text }]}>Mark as Sold Out</Text>
                <Text style={[styles.hintText, { color: theme.muted, marginTop: 2 }]}>
                  This will prevent users from purchasing the artwork.
                </Text>
              </View>
              <TouchableOpacity 
                onPress={() => setIsSoldOut(!isSoldOut)}
                style={[
                  styles.toggleContainer, 
                  { backgroundColor: isSoldOut ? theme.tint : theme.secondary, borderColor: theme.border }
                ]}
                activeOpacity={0.8}
              >
                <View style={[
                  styles.toggleCircle, 
                  { 
                    backgroundColor: '#fff', 
                    transform: [{ translateX: isSoldOut ? 24 : 4 }] 
                  }
                ]} />
              </TouchableOpacity>
            </View>
          )}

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

      <Modal visible={youtubeModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Add YouTube Video</Text>
            <Text style={[styles.modalMessage, { color: theme.text }]}>Paste the YouTube video link here:</Text>
            <TextInput 
              style={[styles.modalInput, { borderColor: theme.border, color: theme.text }]}
              placeholder="https://youtu.be/..."
              placeholderTextColor={theme.muted}
              value={youtubeUrlInput}
              onChangeText={setYoutubeUrlInput}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setYoutubeModalVisible(false)} style={styles.modalButton}>
                <Text style={{ color: theme.text }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => {
                  setYoutubeModalVisible(false);
                  if (youtubeUrlInput) handleYouTubeUrl(youtubeUrlInput);
                }} 
                style={[styles.modalButtonPrimary, { backgroundColor: theme.tint }]}
              >
                <Text style={[styles.modalButtonPrimaryText, { color: theme.background }]}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    height: 180,
    paddingTop: 16,
    textAlignVertical: 'top',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  helperButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  editorContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    minHeight: 400,
  },
  richToolbar: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  richEditor: {
    minHeight: 300,
    flex: 1,
  },
  editorScroll: {
    maxHeight: 500,
  },
  plainInput: {
    minHeight: 300,
    padding: 16,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  toolbar: {
    flexDirection: 'row',
    gap: 12,
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  helperButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  helperButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tabButtons: {
    flexDirection: 'row',
    gap: 16,
  },
  tabButton: {
    paddingVertical: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  previewArea: {
    minHeight: 220,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  hintText: {
    fontSize: 12,
    marginTop: 6,
    fontStyle: 'italic',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    padding: 24,
    borderRadius: 16,
    gap: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalMessage: {
    fontSize: 14,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
  },
  modalButtonPrimary: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    justifyContent: 'center',
  },
  modalButtonPrimaryText: {
    fontWeight: '700',
  },
  toggleContainer: {
    width: 56,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    borderWidth: 1,
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
});
