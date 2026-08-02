import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import MapView, { Marker, Polyline, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');

const HOSTEL = { latitude: 12.843720, longitude: 80.151804 };
const AB3 = { latitude: 12.843700, longitude: 80.154787 };
const BREADCRUMB_PATH = [
  HOSTEL,
  { latitude: 12.843718, longitude: 80.15245 },
  { latitude: 12.843712, longitude: 80.15315 },
  { latitude: 12.843706, longitude: 80.15395 },
  AB3,
];

export default function MapScreen() {
  const [location, setLocation] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    })();
  }, []);

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: 12.843710,
          longitude: 80.153300,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
        customMapStyle={DARK_MAP_STYLE}
      >
        <Polyline
          coordinates={BREADCRUMB_PATH}
          strokeColor="#f59e0b"
          strokeWidth={3}
          lineDashPattern={[5, 5]}
        />

        {location && (
          <Marker coordinate={location} title="You">
             <View style={styles.userMarker}>
                <View style={styles.userMarkerInner} />
             </View>
          </Marker>
        )}

        <Marker coordinate={HOSTEL} title="Hostel">
           <Ionicons name="home" size={24} color="#10b981" />
        </Marker>
        <Marker coordinate={AB3} title="AB3">
           <Ionicons name="school" size={24} color="#a78bfa" />
        </Marker>
      </MapView>

      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.sosButton}
          onPress={() => router.push('/sos')}
        >
          <Ionicons name="alert-circle" size={24} color="white" />
          <Text style={styles.sosText}>ACTIVATE SOS</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0f1520' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6b7280' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e2736' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#080c12' }] },
];

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  overlay: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
    paddingHorizontal: 20,
  },
  sosButton: {
    backgroundColor: '#ef4444',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 16,
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  sosText: { color: 'white', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
  userMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(245, 158, 11, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userMarkerInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#f59e0b',
    borderWidth: 2,
    borderColor: 'white',
  },
});
