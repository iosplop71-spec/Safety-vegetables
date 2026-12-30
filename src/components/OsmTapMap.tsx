import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { theme } from '../theme';
import {
  clampLat,
  latToTileY,
  lngToTileX,
  tileXToLng,
  tileYToLat,
  wrapLng,
} from '../utils/geo';

const ZOOM = 16;
const TILE = 256;

type Props = {
  latitude: number;
  longitude: number;
  interactive?: boolean;
  onPick?: (latitude: number, longitude: number) => void;
};

export function OsmTapMap({ latitude, longitude, interactive = true, onPick }: Props) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  const tiles = useMemo(() => {
    if (size.width === 0 || size.height === 0) return [];
    const centerX = lngToTileX(longitude, ZOOM);
    const centerY = latToTileY(latitude, ZOOM);
    const originX = centerX * TILE - size.width / 2;
    const originY = centerY * TILE - size.height / 2;
    const minTx = Math.floor(originX / TILE);
    const maxTx = Math.floor((originX + size.width) / TILE);
    const minTy = Math.floor(originY / TILE);
    const maxTy = Math.floor((originY + size.height) / TILE);
    const maxIndex = 2 ** ZOOM;
    const next: { key: string; left: number; top: number; uri: string }[] = [];
    for (let tx = minTx; tx <= maxTx; tx += 1) {
      for (let ty = minTy; ty <= maxTy; ty += 1) {
        if (ty < 0 || ty >= maxIndex) continue;
        const wrappedX = ((tx % maxIndex) + maxIndex) % maxIndex;
        next.push({
          key: `${wrappedX}-${ty}`,
          left: tx * TILE - originX,
          top: ty * TILE - originY,
          uri: `https://tile.openstreetmap.org/${ZOOM}/${wrappedX}/${ty}.png`,
        });
      }
    }
    return next;
  }, [latitude, longitude, size.height, size.width]);

  const handlePress = (event: GestureResponderEvent) => {
    if (!interactive || !onPick || size.width === 0) return;
    const { locationX, locationY } = event.nativeEvent;
    const centerX = lngToTileX(longitude, ZOOM);
    const centerY = latToTileY(latitude, ZOOM);
    const worldX = centerX * TILE - size.width / 2 + locationX;
    const worldY = centerY * TILE - size.height / 2 + locationY;
    onPick(clampLat(tileYToLat(worldY / TILE, ZOOM)), wrapLng(tileXToLng(worldX / TILE, ZOOM)));
  };

  return (
    <Pressable
      onLayout={onLayout}
      onPress={handlePress}
      disabled={!interactive}
      style={[StyleSheet.absoluteFill, styles.root]}
      accessibilityRole={interactive ? 'button' : undefined}
      accessibilityLabel={interactive ? 'Tap map to drop a delivery pin' : 'Delivery pin on map'}
    >
      {tiles.map((tile) => (
        <Image
          key={tile.key}
          source={{ uri: tile.uri }}
          style={[styles.tile, { left: tile.left, top: tile.top }]}
          contentFit="cover"
        />
      ))}
      <View pointerEvents="none" style={styles.pin}>
        <View style={styles.pinDot} />
        <View style={styles.pinStem} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
    backgroundColor: '#D3E4D8',
  },
  tile: {
    position: 'absolute',
    width: TILE,
    height: TILE,
  },
  pin: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -11,
    marginTop: -28,
    alignItems: 'center',
  },
  pinDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.brand,
    borderWidth: 3,
    borderColor: theme.white,
  },
  pinStem: {
    width: 3,
    height: 10,
    backgroundColor: theme.brand,
    marginTop: -2,
  },
});
