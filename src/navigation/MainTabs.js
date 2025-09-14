import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

import CameraScreen from '../screens/CameraScreen';
import SensorsScreen from '../screens/SensorsScreen';
import GalleryScreen from '../screens/GalleryScreen';
import SlideshowScreen from '../screens/SlideshowScreen';

const Tab = createBottomTabNavigator();

const getTabBarIcon = (routeName, color, size) => {
  switch (routeName) {
    case 'Camera':
      return <Ionicons name="camera" size={size} color={color} />;
    case 'Sensors':
      return <Ionicons name="speedometer" size={size} color={color} />;
    case 'Gallery':
      return <Ionicons name="images" size={size} color={color} />;
    case 'Slideshow':
      return <Ionicons name="play-circle" size={size} color={color} />;
    default:
      return <Ionicons name="ellipse" size={size} color={color} />;
  }
};

export default function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Camera"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => getTabBarIcon(route.name, color, size),
        tabBarLabel: route.name,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarActiveTintColor: 'tomato',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Camera" component={CameraScreen} />
      <Tab.Screen name="Sensors" component={SensorsScreen} />
      <Tab.Screen name="Gallery" component={GalleryScreen} />
      <Tab.Screen name="Slideshow" component={SlideshowScreen} />
    </Tab.Navigator>
  );
}
