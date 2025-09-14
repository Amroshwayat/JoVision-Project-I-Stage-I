import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  Alert,
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import {
  accelerometer,
  setUpdateIntervalForType,
  SensorTypes,
} from 'react-native-sensors';

export default function SensorsScreen() {
  const [location, setLocation] = useState({
    latitude: 0,
    longitude: 0,
    altitude: 0,
    speed: 0,
  });
  const [orientation, setOrientation] = useState({ x: 0, y: 0, z: 0 });

  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'This app needs access to your location',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  useEffect(() => {
    let locationInterval;
    let accelSubscription;

    const init = async () => {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) {
        Alert.alert('Permission denied', 'Cannot access location');
        return;
      }

      locationInterval = setInterval(() => {
        Geolocation.getCurrentPosition(
          pos => {
            const { coords } = pos;
            setLocation({
              latitude: coords.latitude,
              longitude: coords.longitude,
              altitude: coords.altitude || 0,
              speed: coords.speed || 0,
            });
          },
          err => console.warn(err),
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
        );
      }, 10000);

      setUpdateIntervalForType(SensorTypes.accelerometer, 500);
      accelSubscription = accelerometer.subscribe(
        ({ x, y, z }) =>
          setOrientation({ x: x.toFixed(2), y: y.toFixed(2), z: z.toFixed(2) }),
        error => console.log('Accelerometer error: ', error),
      );
    };

    init();

    return () => {
      if (locationInterval) clearInterval(locationInterval);
      if (accelSubscription) accelSubscription.unsubscribe();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Device Location</Text>
      <Text>Latitude: {location.latitude}</Text>
      <Text>Longitude: {location.longitude}</Text>
      <Text>Altitude: {location.altitude}</Text>
      <Text>Speed: {location.speed}</Text>

      <Text style={[styles.title, { marginTop: 20 }]}>Device Orientation</Text>
      <Text>X: {orientation.x}</Text>
      <Text>Y: {orientation.y}</Text>
      <Text>Z: {orientation.z}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
});
