import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import { pairNames, tx, type AppLocale, type CopyKey } from '../lib/i18n';
import { sessionStore } from '../lib/sessionStore';

const LOCALE_KEY = 'ksv-locale';

type LanguageContextValue = {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  t: (key: CopyKey) => string;
  names: (en: string, km: string) => { primary: string; secondary: string };
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>('km');

  useEffect(() => {
    let cancelled = false;
    void sessionStore.getItem(LOCALE_KEY).then((raw) => {
      if (cancelled) return;
      if (raw === 'en' || raw === 'km') setLocaleState(raw);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const setLocale = useCallback((next: AppLocale) => {
    setLocaleState(next);
    void sessionStore.setItem(LOCALE_KEY, next);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.lang = locale;
  }, [locale]);

  const t = useCallback((key: CopyKey) => tx(locale, key), [locale]);
  const names = useCallback((en: string, km: string) => pairNames(locale, en, km), [locale]);

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, setLocale, t, names }),
    [locale, names, setLocale, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}
