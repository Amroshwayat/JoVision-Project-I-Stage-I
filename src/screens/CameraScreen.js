import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Button, Image, StyleSheet, Alert } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import RNFS from 'react-native-fs';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

export default function CameraScreen() {
  const cameraRef = useRef(null);
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const [preview, setPreview] = useState(null); // holds photo path

  // طلب الإذن عند تحميل الشاشة
  useEffect(() => {
    const checkPermission = async () => {
      if (!hasPermission) {
        await requestPermission();
      }
    };
    checkPermission();
  }, [hasPermission, requestPermission]);

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePhoto();
      setPreview(photo.path);
    } catch (e) {
      Alert.alert('Error', e.message || String(e));
    }
  };

  const onSave = async () => {
    try {
      if (!preview) return;
      const filename = `photo_${uuidv4()}.jpg`;
      const destPath = `${RNFS.DocumentDirectoryPath}/${filename}`;
      await RNFS.copyFile(preview.replace('file://', ''), destPath);
      Alert.alert('Saved', 'Photo saved to app folder!');
      setPreview(null);
    } catch (e) {
      Alert.alert('Save error', e.message || String(e));
    }
  };

  const onDiscard = async () => {
    try {
      if (!preview) return;
      const p = preview.replace('file://', '');
      if (await RNFS.exists(p)) await RNFS.unlink(p);
      setPreview(null);
    } catch (e) {
      console.warn('Discard error:', e);
    }
  };

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text>Waiting for camera permission...</Text>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.center}>
        <Text>No camera found</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={!preview}
        ref={cameraRef}
        photo={true}
      />

      {preview && (
        <View style={styles.preview}>
          <Image source={{ uri: preview }} style={styles.previewImage} />
          <View style={styles.actions}>
            <Button title="Save" onPress={onSave} />
            <Button title="Discard" onPress={onDiscard} />
          </View>
        </View>
      )}

      {!preview && (
        <View style={styles.captureBtn}>
          <Button title="Take Photo" onPress={takePhoto} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  preview: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  previewImage: { width: 300, height: 400, resizeMode: 'contain' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  captureBtn: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
});
