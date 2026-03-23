import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import RenderHTML, { defaultSystemFonts } from 'react-native-render-html';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface RichTextProps {
  content: string;
}

export const RichText: React.FC<RichTextProps> = ({ content }) => {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const { width } = useWindowDimensions();

  if (!content) return null;

  const systemFonts = [...defaultSystemFonts];

  const tagsStyles = {
    body: {
      color: theme.text,
      fontSize: 16,
      lineHeight: 24,
    },
    img: {
      marginVertical: 12,
      borderRadius: 12,
    },
    iframe: {
      marginVertical: 12,
      borderRadius: 12,
    },
    p: {
      marginBottom: 12,
    },
  };

  return (
    <View style={styles.container}>
      <RenderHTML
        contentWidth={width - 48}
        source={{ html: content }}
        tagsStyles={tagsStyles}
        systemFonts={systemFonts}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
