import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** Android/iOS SecureStore historically rejects values near 2KB. Chunk session JSON. */
const CHUNK = 1800;

function webStorage(): Storage | null {
  if (Platform.OS !== 'web') return null;
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

async function nativeGet(key: string): Promise<string | null> {
  const chunksRaw = await SecureStore.getItemAsync(`${key}_chunks`);
  if (chunksRaw) {
    const count = Number(chunksRaw);
    if (!Number.isFinite(count) || count <= 0) return null;
    const parts: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const part = await SecureStore.getItemAsync(`${key}_${i}`);
      if (part == null) return null;
      parts.push(part);
    }
    return parts.join('');
  }
  return SecureStore.getItemAsync(key);
}

async function nativeSet(key: string, value: string): Promise<void> {
  await nativeDelete(key);
  if (value.length <= CHUNK) {
    await SecureStore.setItemAsync(key, value);
    return;
  }
  const count = Math.ceil(value.length / CHUNK);
  await SecureStore.setItemAsync(`${key}_chunks`, String(count));
  for (let i = 0; i < count; i += 1) {
    await SecureStore.setItemAsync(`${key}_${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK));
  }
}

async function nativeDelete(key: string): Promise<void> {
  const chunksRaw = await SecureStore.getItemAsync(`${key}_chunks`);
  if (chunksRaw) {
    const count = Number(chunksRaw);
    if (Number.isFinite(count)) {
      await Promise.all(
        Array.from({ length: count }, (_, i) => SecureStore.deleteItemAsync(`${key}_${i}`).catch(() => undefined)),
      );
    }
    await SecureStore.deleteItemAsync(`${key}_chunks`).catch(() => undefined);
  }
  await SecureStore.deleteItemAsync(key).catch(() => undefined);
}

export const sessionStore = {
  async getItem(key: string): Promise<string | null> {
    const web = webStorage();
    if (web) return web.getItem(key);
    return nativeGet(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    const web = webStorage();
    if (web) {
      web.setItem(key, value);
      return;
    }
    await nativeSet(key, value);
  },
  async removeItem(key: string): Promise<void> {
    const web = webStorage();
    if (web) {
      web.removeItem(key);
      return;
    }
    await nativeDelete(key);
  },
};
