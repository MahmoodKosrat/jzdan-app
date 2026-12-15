// Pure money logic: no React imports, so calc.check.ts can run it in plain Node.
export type TxType = 'expense' | 'income';
export type Tx = {
  id: string;
  type: TxType;
  amount: number; // whole IQD, always positive
  category: string;
  title: string;
  note: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
};
export type Settings = { currency: 'IQD' | 'USD'; theme: 'light' | 'dark'; notifications: boolean };
export type Data = { txs: Tx[]; budget: number; settings: Settings };

export const CATEGORIES: Record<TxType, string[]> = {
  expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Electronics'],
  income: ['Part-time job', 'Allowance', 'Gift'],
};

// The app is scoped to the Figma demo month.
export const MONTH = { year: 2026, label: 'November 2026', short: 'Nov', iso: '2026-11', days: 30, firstWeekday: 0 };
export const DEFAULT_DATE = '2026-11-06';
export const USD_RATE = 1310; // fixed demo rate: 1 USD = 1,310 IQD
export const AMOUNT_ERROR = 'Enter an amount greater than 0 IQD.';

const row = (id: string, type: TxType, amount: number, category: string, title: string, day: string, n: number): Tx =>
  ({ id, type, amount, category, title, note: '', date: `2026-11-${day}`, createdAt: n });

// Sums to the Figma numbers: income 1,200,000; spent 350,000 (Food 140k, Transport 85k, Shopping 75k, Bills 50k).
export function seed(): Data {
  return {
    budget: 500_000,
    settings: { currency: 'IQD', theme: 'light', notifications: true },
    txs: [
      row('s1', 'expense', 12_000, 'Transport', 'Taxi', '05', 9),
      row('s2', 'income', 200_000, 'Part-time job', 'Part-time job', '03', 8),
      row('s3', 'expense', 25_000, 'Bills', 'Internet', '02', 7),
      row('s4', 'income', 1_000_000, 'Allowance', 'Monthly allowance', '01', 6),
      row('s5', 'expense', 140_000, 'Food', 'Food and groceries', '01', 5),
      row('s6', 'expense', 73_000, 'Transport', 'Fuel and rides', '01', 4),
      row('s7', 'expense', 75_000, 'Shopping', 'Clothes', '01', 3),
      row('s8', 'expense', 25_000, 'Bills', 'Phone bill', '01', 2),
    ],
  };
}

/** Whole number > 0, commas and spaces allowed as separators. null = invalid. */
export function parseAmount(text: string): number | null {
  const clean = text.replace(/[,\s]/g, '');
  if (!/^\d{1,12}$/.test(clean)) return null;
  const n = Number(clean);
  return n > 0 ? n : null;
}

export function totals(txs: Tx[]) {
  let income = 0, spent = 0;
  const by: Record<string, number> = {};
  for (const t of txs) {
    if (t.type === 'income') income += t.amount;
    else {
      spent += t.amount;
      by[t.category] = (by[t.category] ?? 0) + t.amount;
    }
  }
  const categories = Object.entries(by)
    .map(([name, amount]) => ({ name, amount, share: Math.round((amount / spent) * 100) }))
    .sort((a, b) => b.amount - a.amount);
  return { income, spent, balance: income - spent, categories };
}

export function budgetInfo(spent: number, limit: number) {
  const percent = Math.round((spent / limit) * 100);
  return { percent, remaining: limit - spent, over: spent > limit, fill: Math.min(100, (spent / limit) * 100) };
}

const group = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export function money(iqd: number, currency: Settings['currency'] = 'IQD', sign = ''): string {
  const s = iqd < 0 ? '−' : sign;
  const abs = Math.abs(iqd);
  if (currency === 'IQD') return `${s}${group(abs)} IQD`;
  const [int, dec] = (abs / USD_RATE).toFixed(2).split('.');
  return `${s}$${group(Number(int))}.${dec}`;
}

export function filterTxs(txs: Tx[], query: string, filter: 'all' | TxType): Tx[] {
  const q = query.trim().toLowerCase();
  return txs
    .filter((t) => (filter === 'all' || t.type === filter) &&
      (!q || [t.title, t.category, t.note].some((v) => v.toLowerCase().includes(q))))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}

export const shortDate = (iso: string) => `${iso.slice(8)} ${MONTH.short}`;
export const longDate = (iso: string) => `${iso.slice(8)} ${MONTH.short} ${MONTH.year}`;
