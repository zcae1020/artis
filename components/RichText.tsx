import React, { useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions, Platform } from 'react-native';
import RenderHTML, { defaultSystemFonts, HTMLElementModel, HTMLContentModel } from 'react-native-render-html';
import YoutubePlayer from 'react-native-youtube-iframe';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface RichTextProps {
  content: string;
}

const customHTMLElementModels = {
  iframe: HTMLElementModel.fromCustomModel({
    tagName: 'iframe',
    mixedUAStyles: {
      width: '100%',
      aspectRatio: 16 / 9,
    },
    contentModel: HTMLContentModel.block,
  }),
};

export const RichText: React.FC<RichTextProps> = ({ content }) => {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const { width } = useWindowDimensions();

  const renderers = useMemo(() => {
    return {
      iframe: ({ tnode }: any) => {
        let src = tnode.attributes?.src;
        if (!src) return null;

        if (Platform.OS === 'web') {
          // @ts-ignore - explicitly rendering iframe on web
          return (
            <iframe
              src={src}
              style={{ width: '100%', aspectRatio: '16/9', border: 'none', borderRadius: 12, margin: '12px 0' }}
              allowFullScreen
              allow="autoplay; encrypted-media; picture-in-picture"
            />
          );
        }

        const match = src.match(/\/embed\/([^?]+)/);
        const videoId = match ? match[1] : null;

        if (!videoId) return null;

        return (
          <View style={{ width: '100%', marginVertical: 12, borderRadius: 12, overflow: 'hidden', backgroundColor: '#000' }}>
            <YoutubePlayer
              height={(width - 48) * (9 / 16)}
              videoId={videoId}
              webViewStyle={{ opacity: 0.99 }}
              forceAndroidAutoplay={false}
              webViewProps={{
                allowsFullscreenVideo: true,
              }}
              initialPlayerParams={{
                preventFullScreen: false,
                modestbranding: true,
                rel: false,
                origin: 'https://www.youtube.com',
              }}
            />
          </View>
        );
      },
    };
  }, [width]);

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
        customHTMLElementModels={customHTMLElementModels}
        renderers={renderers}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});

