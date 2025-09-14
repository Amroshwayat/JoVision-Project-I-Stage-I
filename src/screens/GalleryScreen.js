import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import RNFS from 'react-native-fs';

export default function GalleryScreen() {
  const [images, setImages] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadImages = async () => {
    const files = await RNFS.readDir(RNFS.DocumentDirectoryPath);
    const jpgFiles = files.filter(f => f.isFile() && f.name.endsWith('.jpg'));
    setImages(jpgFiles.map(f => ({ path: 'file://' + f.path, name: f.name })));
  };

  useEffect(() => {
    loadImages();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadImages();
    setRefreshing(false);
  };

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Image source={{ uri: item.path }} style={styles.img} />
      <TouchableOpacity
        onPress={async () => {
          await RNFS.unlink(item.path.replace('file://', ''));
          loadImages();
        }}
      >
        <Text>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={images}
        keyExtractor={(i, idx) => i.path + idx}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={{ padding: 20 }}>
            <Text>No images yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  item: { padding: 8, flexDirection: 'row', alignItems: 'center' },
  img: { width: 100, height: 100, marginRight: 12 },
});
