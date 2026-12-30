import type { Href } from 'expo-router';

const ALLOWED_RETURNS = new Set(['/checkout']);
const STORAGE_KEY = 'ksv-auth-return';

let pendingReturn: string | null = null;

function persist(path: string | null): void {
  pendingReturn = path;
  if (typeof window === 'undefined') return;
  try {
    if (path) window.sessionStorage.setItem(STORAGE_KEY, path);
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private mode still keeps the in-memory path for email sign-in.
  }
}

function load(): string | null {
  if (pendingReturn && ALLOWED_RETURNS.has(pendingReturn)) return pendingReturn;
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    return stored && ALLOWED_RETURNS.has(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function setAuthReturnTo(path: string | null): void {
  persist(path && ALLOWED_RETURNS.has(path) ? path : null);
}

export function clearAuthReturnTo(): void {
  persist(null);
}

export function resolveAuthReturnTo(): Href {
  const path = load() ?? '/(tabs)';
  return path as Href;
}
