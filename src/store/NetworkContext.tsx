import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type NetworkContextValue = {
  isOnline: boolean;
  isOffline: boolean;
};

const NetworkContext = createContext<NetworkContextValue | null>(null);

function onlineFrom(state: NetInfoState): boolean {
  if (state.isConnected === false) return false;
  if (state.isInternetReachable === false) return false;
  return true;
}

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(onlineFrom(state));
    });
    NetInfo.fetch()
      .then((state) => setIsOnline(onlineFrom(state)))
      .catch(() => undefined);
    return unsubscribe;
  }, []);

  const value = useMemo(() => ({ isOnline, isOffline: !isOnline }), [isOnline]);
  return <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>;
}

export function useNetwork(): NetworkContextValue {
  const context = useContext(NetworkContext);
  if (!context) throw new Error('useNetwork must be used within NetworkProvider');
  return context;
}
