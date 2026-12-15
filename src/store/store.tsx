import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { palettes, type Colors } from '@/constants/brand';
import { DEMO_BUDGET, demoTxs, emptyData, money, type Data, type Settings, type Tx } from '@/data/calc';

const KEY = 'jzdan-data-v1';

type Store = Data & {
  colors: Colors;
  fmt: (iqd: number, sign?: string) => string;
  addTx: (tx: Omit<Tx, 'id' | 'createdAt'>) => Tx;
  deleteTx: (id: string) => void;
  setBudget: (limit: number) => void;
  setSettings: (s: Settings) => void;
  loadDemo: () => void;
  storageError: boolean;
};

const Ctx = createContext<Store | null>(null);

function parse(raw: string | null): Data {
  try {
    const d = JSON.parse(raw ?? '');
    const ok = Array.isArray(d.txs) && typeof d.budget === 'number' && d.budget >= 0 && d.settings &&
      d.txs.every((t: Tx) => t.id && t.amount > 0 && typeof t.title === 'string' && typeof t.date === 'string');
    return ok ? d : emptyData();
  } catch {
    return emptyData();
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setData(parse(raw)))
      .catch(() => { setStorageError(true); setData(emptyData()); });
  }, []);

  // Writes only after the initial read has finished, so a refresh cannot overwrite saved data with an empty state.
  useEffect(() => {
    if (data && !storageError) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => setStorageError(true));
  }, [data, storageError]);

  if (!data) return null;
  const update = (fn: (d: Data) => Data) => setData((d) => fn(d!));
  const value: Store = {
    ...data,
    storageError,
    colors: palettes[data.settings.theme] ?? palettes.light,
    fmt: (iqd, sign) => money(iqd, data.settings.currency, sign),
    addTx: (tx) => {
      const full = { ...tx, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), createdAt: Date.now() };
      update((d) => ({ ...d, txs: [...d.txs, full] }));
      return full;
    },
    deleteTx: (id) => update((d) => ({ ...d, txs: d.txs.filter((t) => t.id !== id) })),
    setBudget: (budget) => update((d) => ({ ...d, budget })),
    setSettings: (settings) => update((d) => ({ ...d, settings })),
    loadDemo: () => update((d) => (d.txs.length ? d : { ...d, txs: demoTxs(), budget: d.budget || DEMO_BUDGET })),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
