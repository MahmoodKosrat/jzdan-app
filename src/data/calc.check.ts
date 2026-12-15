/// <reference types="node" />
// Self-check for the money and date logic. Run: node src/data/calc.check.ts
import assert from 'node:assert/strict';
import * as c from './calc.ts';

let n = 0;
const check = (name: string, fn: () => void) => { fn(); n++; console.log('PASS', name); };
const now = new Date(2026, 11, 16, 10);
const demo = c.demoTxs(now);
const groceries: c.Tx = { id: 'x', type: 'expense', amount: 35_000, category: 'Food', title: 'Weekly groceries', note: 'Weekly groceries', date: '2026-12-16', createdAt: 99 };
const after = [...demo, groceries];

check('a new user has no transactions and no budget', () => {
  assert.deepEqual([c.emptyData().txs, c.emptyData().budget], [[], 0]);
});
check('no budget set: no NaN, no Infinity, never over', () => {
  assert.deepEqual(c.budgetInfo(5000, 0), { percent: 0, remaining: 0, over: false, fill: 0 });
});
check('demo data matches Figma totals', () => {
  const t = c.totals(demo);
  assert.deepEqual([t.income, t.spent, t.balance], [1_200_000, 350_000, 850_000]);
  assert.deepEqual(t.categories.map((x) => [x.name, x.amount]), [['Food', 140_000], ['Transport', 85_000], ['Shopping', 75_000], ['Bills', 50_000]]);
});
check('demo dates are in the current month and never in the future', () => {
  for (const day of [1, 2, 4, 28]) {
    const d = new Date(2027, 0, day);
    assert.ok(c.demoTxs(d).every((t) => c.monthOf(t.date) === '2027-01' && t.date <= c.todayISO(d)));
  }
});
check('today is the local date, just after and just before midnight', () => {
  assert.equal(c.todayISO(new Date(2027, 0, 1, 0, 5)), '2027-01-01');
  assert.equal(c.todayISO(new Date(2026, 11, 31, 23, 55)), '2026-12-31');
});
check('month arithmetic crosses years', () => {
  assert.equal(c.shiftMonth('2026-12', 1), '2027-01');
  assert.equal(c.shiftMonth('2027-01', -1), '2026-12');
  assert.equal(c.shiftMonth('2026-06', -12), '2025-06');
  assert.equal(c.monthLabel('2027-01'), 'January 2027');
});
check('month lengths, including leap February', () => {
  assert.deepEqual(['2026-02', '2028-02', '2026-04', '2026-12'].map(c.daysIn), [28, 29, 30, 31]);
  assert.equal(c.firstWeekday('2026-11'), 0);
});
check('monthly totals only count that month', () => {
  const mixed = [...demo, { ...groceries, date: '2026-11-30' }, { ...groceries, date: '2025-12-16' }];
  assert.equal(c.totals(c.inMonth(mixed, '2026-12')).spent, 350_000);
  assert.equal(c.totals(c.inMonth(mixed, '2026-11')).spent, 35_000);
  assert.equal(c.totals(mixed).balance, 780_000);
});
check('adding a 35,000 food expense', () => {
  const t = c.totals(after);
  assert.deepEqual([t.spent, t.balance, t.categories[0].amount], [385_000, 815_000, 175_000]);
  const b = c.budgetInfo(t.spent, 500_000);
  assert.deepEqual([b.percent, b.remaining], [77, 115_000]);
});
check('adding income changes income and balance only', () => {
  const t = c.totals([...demo, { ...groceries, type: 'income', category: 'Gift', amount: 50_000 }]);
  assert.deepEqual([t.income, t.spent, t.balance], [1_250_000, 350_000, 900_000]);
});
check('deleting a row restores the totals', () => {
  assert.equal(c.totals(after.filter((t) => t.id !== 'x')).spent, 350_000);
});
check('over budget: bar capped, remaining negative', () => {
  assert.deepEqual(c.budgetInfo(350_000, 300_000), { percent: 117, remaining: -50_000, over: true, fill: 100 });
});
check('IQD validation', () => {
  for (const bad of ['', ' ', '0', '000', '-5', 'abc', '12a', '1.5', '1e3']) assert.equal(c.parseAmount(bad), null, bad);
  assert.equal(c.parseAmount('35,000'), 35_000);
  assert.equal(c.parseAmount(' 35000 '), 35_000);
});
check('USD validation, decimals allowed, "12,50" refused', () => {
  for (const bad of ['', '0', '0.00', '-5', 'abc', '12,50', '1.234', '1e3', '.']) assert.equal(c.parseAmount(bad, 'USD'), null, bad);
  assert.equal(c.parseAmount('10.99', 'USD'), 14_396.9);
  assert.equal(c.parseAmount('.5', 'USD'), 655);
  assert.equal(c.parseAmount('1,000', 'USD'), 1_310_000);
});
check('every cent up to $1,000 displays back as typed', () => {
  for (let cents = 1; cents <= 100_000; cents++) {
    const text = (cents / 100).toFixed(2);
    assert.equal(c.amountText(c.parseAmount(text, 'USD')!, 'USD').replace(',', ''), text);
  }
});
check('USD totals do not drift: 100 x $0.05 = $5.00', () => {
  const txs = Array.from({ length: 100 }, () => ({ ...groceries, amount: c.parseAmount('0.05', 'USD')! }));
  assert.equal(c.money(c.totals(txs).spent, 'USD'), '$5.00');
});
check('money formatting', () => {
  assert.equal(c.money(850_000), '850,000 IQD');
  assert.equal(c.money(14_396.9), '14,397 IQD');
  assert.equal(c.money(-12_000), '−12,000 IQD');
  assert.equal(c.money(200_000, 'IQD', '+'), '+200,000 IQD');
  assert.equal(c.money(1_310_000, 'USD'), '$1,000.00');
});
check('search and filters', () => {
  assert.equal(c.filterTxs(after, 'coffee', 'all').length, 0);
  assert.deepEqual(c.filterTxs(after, 'TAXI', 'all').map((t) => t.title), ['Taxi']);
  assert.equal(c.filterTxs(after, '', 'income').length, 2);
  assert.equal(c.filterTxs(after, 'groceries', 'income').length, 0);
  assert.equal(c.filterTxs(after, '', 'all')[0].id, 'x');
});
console.log(`\n${n}/${n} checks passed`);
