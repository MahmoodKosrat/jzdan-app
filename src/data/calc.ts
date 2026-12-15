// Pure money and date logic: no React imports, so calc.check.ts can run it in plain Node.
export type TxType = 'expense' | 'income';
export type Tx = {
  id: string;
  type: TxType;
  amount: number; // always positive, always IQD (USD entries keep one decimal so they stay exact)
  category: string;
  title: string;
  note: string;
  date: string; // YYYY-MM-DD, local calendar date
  createdAt: number;
};
export type Currency = 'IQD' | 'USD';
export type Settings = { currency: Currency; theme: 'light' | 'dark'; notifications: boolean };
export type Data = { txs: Tx[]; budget: number; settings: Settings }; // budget 0 = no limit set

export const CATEGORIES: Record<TxType, string[]> = {
  expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Electronics'],
  income: ['Part-time job', 'Allowance', 'Gift'],
};

export const USD_RATE = 1310; // fixed demo rate: 1 USD = 1,310 IQD

export const emptyData = (): Data => ({
  txs: [],
  budget: 0,
  settings: { currency: 'IQD', theme: 'light', notifications: true },
});

// Dates are built from local calendar parts: toISOString() is UTC and gives yesterday just after midnight in Iraq.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const pad = (n: number) => String(n).padStart(2, '0');

export const todayISO = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
/** A month is identified by its "YYYY-MM" key. */
export const monthOf = (iso: string) => iso.slice(0, 7);
export const monthName = (month: string) => MONTHS[Number(month.slice(5, 7)) - 1];
export const monthLabel = (month: string) => `${monthName(month)} ${month.slice(0, 4)}`;
export function shiftMonth(month: string, by: number) {
  const n = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + by;
  return `${Math.floor(n / 12)}-${pad((n % 12) + 1)}`;
}
export const daysIn = (month: string) => new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
export const firstWeekday = (month: string) => new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1).getDay();
export const shortDate = (iso: string) => `${iso.slice(8)} ${monthName(iso).slice(0, 3)}`;
export const longDate = (iso: string) => `${shortDate(iso)} ${iso.slice(0, 4)}`;

// Optional demo rows, dated in the current month (never in the future). They add up to the Figma numbers:
// income 1,200,000; spent 350,000 (Food 140k, Transport 85k, Shopping 75k, Bills 50k).
export const DEMO_BUDGET = 500_000;
export function demoTxs(now = new Date()): Tx[] {
  const row = (n: number, type: TxType, amount: number, category: string, title: string, day: number): Tx => ({
    id: `demo${n}`, type, amount, category, title, note: '', createdAt: n,
    date: `${monthOf(todayISO(now))}-${pad(Math.min(day, now.getDate()))}`,
  });
  return [
    row(9, 'expense', 12_000, 'Transport', 'Taxi', 5),
    row(8, 'income', 200_000, 'Part-time job', 'Part-time job', 3),
    row(7, 'expense', 25_000, 'Bills', 'Internet', 2),
    row(6, 'income', 1_000_000, 'Allowance', 'Monthly allowance', 1),
    row(5, 'expense', 140_000, 'Food', 'Food and groceries', 1),
    row(4, 'expense', 73_000, 'Transport', 'Fuel and rides', 1),
    row(3, 'expense', 75_000, 'Shopping', 'Clothes', 1),
    row(2, 'expense', 25_000, 'Bills', 'Phone bill', 1),
  ];
}

/** What the user typed, in their selected currency, as IQD. null = invalid. */
export function parseAmount(text: string, currency: Currency = 'IQD'): number | null {
  if (currency === 'IQD') {
    const clean = text.replace(/[,\s]/g, '');
    if (!/^\d{1,12}$/.test(clean)) return null;
    return Number(clean) || null;
  }
  // Commas only as thousands separators, otherwise "12,50" would be read as $1,250.
  const clean = text.trim();
  if (!/^((\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?|\.\d{1,2})$/.test(clean)) return null;
  const cents = Math.round(Number(clean.replace(/,/g, '')) * 100);
  if (cents <= 0 || cents > 99_999_999_999) return null;
  return Math.round((cents * USD_RATE) / 10) / 10;
}

export const amountError = (currency: Currency) =>
  currency === 'IQD' ? 'Enter an amount greater than 0 IQD.' : 'Enter an amount greater than 0 USD, for example 10.99.';
export const limitError = (currency: Currency) =>
  currency === 'IQD' ? 'Enter a monthly limit greater than 0 IQD, for example 500,000.' : 'Enter a monthly limit greater than 0 USD, for example 400.';

const sum = (a: number, b: number) => Math.round((a + b) * 10) / 10;

export function totals(txs: Tx[]) {
  let income = 0, spent = 0;
  const by: Record<string, number> = {};
  for (const t of txs) {
    if (t.type === 'income') income = sum(income, t.amount);
    else {
      spent = sum(spent, t.amount);
      by[t.category] = sum(by[t.category] ?? 0, t.amount);
    }
  }
  const categories = Object.entries(by)
    .map(([name, amount]) => ({ name, amount, share: Math.round((amount / spent) * 100) }))
    .sort((a, b) => b.amount - a.amount);
  return { income, spent, balance: sum(income, -spent), categories };
}

export const inMonth = (txs: Tx[], month: string) => txs.filter((t) => monthOf(t.date) === month);

export function budgetInfo(spent: number, limit: number) {
  if (!(limit > 0)) return { percent: 0, remaining: 0, over: false, fill: 0 };
  const percent = Math.round((spent / limit) * 100);
  return { percent, remaining: sum(limit, -spent), over: spent > limit, fill: Math.min(100, (spent / limit) * 100) };
}

const group = (n: number | string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const usd = (iqd: number) => {
  const [int, dec] = (iqd / USD_RATE).toFixed(2).split('.');
  return `${group(int)}.${dec}`;
};

export function money(iqd: number, currency: Currency = 'IQD', sign = ''): string {
  const s = iqd < 0 ? '−' : sign;
  const abs = Math.abs(iqd);
  return currency === 'IQD' ? `${s}${group(Math.round(abs))} IQD` : `${s}$${usd(abs)}`;
}

/** A stored IQD amount as editable text in the selected currency. */
export const amountText = (iqd: number, currency: Currency) =>
  !iqd ? '' : currency === 'IQD' ? group(Math.round(iqd)) : usd(iqd);

export function filterTxs(txs: Tx[], query: string, filter: 'all' | TxType): Tx[] {
  const q = query.trim().toLowerCase();
  return txs
    .filter((t) => (filter === 'all' || t.type === filter) &&
      (!q || [t.title, t.category, t.note].some((v) => v.toLowerCase().includes(q))))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}
