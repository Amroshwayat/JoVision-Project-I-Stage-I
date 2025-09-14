import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  Image,
  Button,
  Dimensions,
  Text,
  StyleSheet,
} from 'react-native';
import RNFS from 'react-native-fs';

const { width } = Dimensions.get('window');

export default function SlideshowScreen() {
  const [images, setImages] = useState([]);
  const [playing, setPlaying] = useState(true);
  const listRef = useRef(null);
  const indexRef = useRef(0);
  const timerRef = useRef(null);
  const imagesDir = RNFS.DocumentDirectoryPath;

  const loadImages = useCallback(async () => {
    try {
      const files = await RNFS.readDir(imagesDir);
      const imgs = files
        .filter(f => f.isFile() && f.name.endsWith('.jpg'))
        .map(f => ({ path: 'file://' + f.path }));
      setImages(imgs);
    } catch (e) {
      console.warn('Error loading images', e);
    }
  }, [imagesDir]);

  useEffect(() => {
    loadImages();
    return () => cleanup();
  }, [loadImages]);

  const cleanup = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  useEffect(() => {
    if (playing && images.length > 0) {
      timerRef.current = setInterval(() => {
        indexRef.current = (indexRef.current + 1) % images.length;
        listRef.current?.scrollToIndex({
          index: indexRef.current,
          animated: true,
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing, images]);

  if (images.length === 0) {
    return (
      <View style={styles.center}>
        <Text>No images to show</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        ref={listRef}
        data={images}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        keyExtractor={(i, idx) => i.path + idx}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item.path }}
            style={{ width: width, height: '100%', resizeMode: 'contain' }}
          />
        )}
      />
      <View style={styles.buttonContainer}>
        <Button
          title={playing ? 'Pause' : 'Resume'}
          onPress={() => setPlaying(p => !p)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  buttonContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
});
