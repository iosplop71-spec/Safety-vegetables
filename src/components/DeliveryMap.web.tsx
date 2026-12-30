import { useEffect, useId, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { DeliveryPin } from '../types';
import { getGoogleMapsBrowserKey } from '../utils/deviceLocation';
import { OsmTapMap } from './OsmTapMap';

type MapSource = 'google' | 'osm';

type Props = {
  pin: DeliveryPin;
  interactive?: boolean;
  onPick?: (latitude: number, longitude: number) => void;
  onSourceChange?: (source: MapSource) => void;
};

type GoogleMapsApi = {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => GoogleMap;
  Marker: new (opts: Record<string, unknown>) => GoogleMarker;
};

type GoogleMap = {
  panTo: (pos: { lat: number; lng: number }) => void;
  addListener: (name: string, handler: (event: { latLng?: { lat: () => number; lng: () => number } }) => void) => void;
};

type GoogleMarker = {
  setPosition: (pos: { lat: number; lng: number }) => void;
};

type GoogleWindow = typeof globalThis & {
  gm_authFailure?: () => void;
  google?: { maps?: GoogleMapsApi };
};

let mapsPromise: Promise<GoogleMapsApi> | null = null;

function loadGoogleMapsJs(key: string): Promise<GoogleMapsApi> {
  const existing = (globalThis as GoogleWindow).google?.maps;
  if (existing) return Promise.resolve(existing);
  if (mapsPromise) return mapsPromise;

  mapsPromise = new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('Google Maps is web-only'));
      return;
    }
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}`;
    script.async = true;
    script.onload = () => {
      const api = (globalThis as GoogleWindow).google?.maps;
      if (api) resolve(api);
      else reject(new Error('Google Maps loaded without maps API'));
    };
    script.onerror = () => {
      mapsPromise = null;
      reject(new Error('Google Maps failed to load'));
    };
    document.head.appendChild(script);
  });
  return mapsPromise;
}

function GoogleWebMap({
  pin,
  interactive,
  onPick,
  onReady,
  onFail,
}: Props & { onReady: () => void; onFail: () => void }) {
  const reactId = useId();
  const hostId = `ksv-gmap-${reactId.replace(/:/g, '')}`;
  const mapRef = useRef<GoogleMap | null>(null);
  const markerRef = useRef<GoogleMarker | null>(null);
  const onPickRef = useRef(onPick);
  const pinRef = useRef(pin);
  const onReadyRef = useRef(onReady);
  const onFailRef = useRef(onFail);

  useEffect(() => {
    onPickRef.current = onPick;
    pinRef.current = pin;
    onReadyRef.current = onReady;
    onFailRef.current = onFail;
  }, [onFail, onPick, onReady, pin]);

  useEffect(() => {
    const key = getGoogleMapsBrowserKey();
    if (!key || typeof document === 'undefined') {
      onFailRef.current();
      return undefined;
    }
    let cancelled = false;

    loadGoogleMapsJs(key)
      .then((gmaps) => {
        if (cancelled) return;
        const host = document.getElementById(hostId);
        if (!host) {
          onFailRef.current();
          return;
        }
        const current = pinRef.current;
        const map = new gmaps.Map(host, {
          center: { lat: current.latitude, lng: current.longitude },
          zoom: 16,
          disableDefaultUI: true,
          zoomControl: interactive,
          gestureHandling: interactive ? 'cooperative' : 'none',
          clickableIcons: false,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });
        const marker = new gmaps.Marker({
          position: { lat: current.latitude, lng: current.longitude },
          map,
        });
        mapRef.current = map;
        markerRef.current = marker;
        map.addListener('tilesloaded', () => {
          if (!cancelled) onReadyRef.current();
        });
        if (interactive) {
          map.addListener('click', (event) => {
            const latLng = event.latLng;
            if (!latLng) return;
            onPickRef.current?.(latLng.lat(), latLng.lng());
          });
        }
      })
      .catch(() => {
        if (!cancelled) onFailRef.current();
      });

    return () => {
      cancelled = true;
    };
  }, [hostId, interactive]);

  useEffect(() => {
    const pos = { lat: pin.latitude, lng: pin.longitude };
    markerRef.current?.setPosition(pos);
    mapRef.current?.panTo(pos);
  }, [pin.latitude, pin.longitude]);

  return <View nativeID={hostId} style={StyleSheet.absoluteFill} />;
}

export function DeliveryMap({ pin, interactive = true, onPick, onSourceChange }: Props) {
  const key = getGoogleMapsBrowserKey();
  const [googleReady, setGoogleReady] = useState(false);
  const [googleFailed, setGoogleFailed] = useState(!key);

  useEffect(() => {
    onSourceChange?.(googleReady && !googleFailed ? 'google' : 'osm');
  }, [googleFailed, googleReady, onSourceChange]);

  useEffect(() => {
    if (!key || typeof window === 'undefined') return undefined;
    const win = globalThis as GoogleWindow;
    const previous = win.gm_authFailure;
    win.gm_authFailure = () => {
      previous?.();
      mapsPromise = null;
      setGoogleFailed(true);
      setGoogleReady(false);
    };
    loadGoogleMapsJs(key).catch(() => {
      setGoogleFailed(true);
    });
    return () => {
      win.gm_authFailure = previous;
    };
  }, [key]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <OsmTapMap
        latitude={pin.latitude}
        longitude={pin.longitude}
        interactive={interactive && (!googleReady || googleFailed)}
        onPick={onPick}
      />
      {key && !googleFailed ? (
        <View
          pointerEvents={googleReady ? 'auto' : 'none'}
          style={[StyleSheet.absoluteFill, !googleReady && styles.hidden]}
        >
          <GoogleWebMap
            pin={pin}
            interactive={interactive}
            onPick={onPick}
            onReady={() => setGoogleReady(true)}
            onFail={() => {
              setGoogleFailed(true);
              setGoogleReady(false);
            }}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: {
    opacity: 0,
  },
});
