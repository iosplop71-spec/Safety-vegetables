import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker, type MapPressEvent, type Region } from 'react-native-maps';
import type { DeliveryPin } from '../types';
import { theme } from '../theme';

type Props = {
  pin: DeliveryPin;
  interactive?: boolean;
  onPick?: (latitude: number, longitude: number) => void;
  onSourceChange?: (source: 'google' | 'osm') => void;
};

function regionFor(pin: DeliveryPin): Region {
  return {
    latitude: pin.latitude,
    longitude: pin.longitude,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };
}

export function DeliveryMap({ pin, interactive = true, onPick, onSourceChange }: Props) {
  const mapRef = useRef<MapView>(null);
  const latitude = pin.latitude;
  const longitude = pin.longitude;

  useEffect(() => {
    onSourceChange?.('google');
  }, [onSourceChange]);

  useEffect(() => {
    mapRef.current?.animateToRegion(
      { latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 },
      280,
    );
  }, [latitude, longitude]);

  const handlePress = (event: MapPressEvent) => {
    if (!interactive || !onPick) return;
    const { latitude, longitude } = event.nativeEvent.coordinate;
    onPick(latitude, longitude);
  };

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      initialRegion={regionFor(pin)}
      onPress={handlePress}
      scrollEnabled={interactive}
      zoomEnabled={interactive}
      pitchEnabled={false}
      rotateEnabled={false}
      toolbarEnabled={false}
      showsUserLocation={false}
      showsMyLocationButton={false}
      liteMode={!interactive}
      accessibilityLabel="Delivery map"
    >
      <Marker
        coordinate={{ latitude: pin.latitude, longitude: pin.longitude }}
        title={pin.label}
        pinColor={theme.brand}
        draggable={interactive}
        onDragEnd={(event) => {
          if (!onPick) return;
          const { latitude, longitude } = event.nativeEvent.coordinate;
          onPick(latitude, longitude);
        }}
      />
    </MapView>
  );
}
