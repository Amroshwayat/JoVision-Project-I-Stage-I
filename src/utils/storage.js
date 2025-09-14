import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';

const IMAGES_KEY = 'JOVISION_IMAGES';
const APP_IMAGE_DIR = RNFS.DocumentDirectoryPath + '/JoVisionImages';

export async function ensureImageDir() {
  const exists = await RNFS.exists(APP_IMAGE_DIR);
  if (!exists) await RNFS.mkdir(APP_IMAGE_DIR);
}

export async function saveTempPhotoToApp(
  photoPath /* from camera temp path */,
  filename,
) {
  await ensureImageDir();
  const dest = `${APP_IMAGE_DIR}/${filename}`;
  await RNFS.moveFile(photoPath, dest); // move temp -> permanent
  const savedList = await getSavedImages();
  savedList.unshift({
    path: 'file://' + dest,
    name: filename,
    savedAt: Date.now(),
  });
  await AsyncStorage.setItem(IMAGES_KEY, JSON.stringify(savedList));
  return dest;
}

export async function deleteFile(path) {
  if (await RNFS.exists(path)) await RNFS.unlink(path);
  // also remove from storage list
  let list = await getSavedImages();
  list = list.filter(i => i.path !== path && i.path !== 'file://' + path);
  await AsyncStorage.setItem(IMAGES_KEY, JSON.stringify(list));
}

export async function getSavedImages() {
  const raw = await AsyncStorage.getItem(IMAGES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}
