/// <reference types="node" />
// Self-check for the money logic. Run: node src/data/calc.check.ts
import assert from 'node:assert/strict';
import { seed, totals, budgetInfo, parseAmount, money, filterTxs, type Tx } from './calc.ts';

let n = 0;
const check = (name: string, fn: () => void) => { fn(); n++; console.log('PASS', name); };
const d = seed();
const groceries: Tx = { id: 'x', type: 'expense', amount: 35_000, category: 'Food', title: 'Weekly groceries', note: 'Weekly groceries', date: '2026-11-06', createdAt: 99 };
const after = [...d.txs, groceries];

check('seed matches Figma totals', () => {
  const t = totals(d.txs);
  assert.deepEqual([t.income, t.spent, t.balance], [1_200_000, 350_000, 850_000]);
  assert.deepEqual(t.categories.map((c) => [c.name, c.amount]), [['Food', 140_000], ['Transport', 85_000], ['Shopping', 75_000], ['Bills', 50_000]]);
});
check('seed budget is 70% used, 150,000 left', () => {
  assert.deepEqual(budgetInfo(350_000, 500_000), { percent: 70, remaining: 150_000, over: false, fill: 70 });
});
check('adding a 35,000 food expense', () => {
  const t = totals(after);
  assert.deepEqual([t.spent, t.balance, t.categories[0].amount], [385_000, 815_000, 175_000]);
  const b = budgetInfo(t.spent, 500_000);
  assert.deepEqual([b.percent, b.remaining], [77, 115_000]);
});
check('adding income changes income and balance only', () => {
  const t = totals([...d.txs, { ...groceries, type: 'income', category: 'Gift', amount: 50_000 }]);
  assert.deepEqual([t.income, t.spent, t.balance], [1_250_000, 350_000, 900_000]);
});
check('deleting a row restores the totals', () => {
  assert.equal(totals(after.filter((t) => t.id !== 'x')).spent, 350_000);
});
check('over budget: bar capped, remaining negative', () => {
  assert.deepEqual(budgetInfo(350_000, 300_000), { percent: 117, remaining: -50_000, over: true, fill: 100 });
});
check('no expenses: no categories, no NaN', () => {
  assert.deepEqual(totals([]).categories, []);
});
check('amount validation', () => {
  for (const bad of ['', ' ', '0', '000', '-5', 'abc', '12a', '1.5', '1e3']) assert.equal(parseAmount(bad), null, bad);
  assert.equal(parseAmount('35,000'), 35_000);
  assert.equal(parseAmount(' 35000 '), 35_000);
});
check('money formatting', () => {
  assert.equal(money(850_000), '850,000 IQD');
  assert.equal(money(-12_000), '−12,000 IQD');
  assert.equal(money(200_000, 'IQD', '+'), '+200,000 IQD');
  assert.equal(money(1_310_000, 'USD'), '$1,000.00');
});
check('search and filters', () => {
  assert.equal(filterTxs(after, 'coffee', 'all').length, 0);
  assert.deepEqual(filterTxs(after, 'TAXI', 'all').map((t) => t.id), ['s1']);
  assert.deepEqual(filterTxs(after, '', 'income').map((t) => t.id), ['s2', 's4']);
  assert.equal(filterTxs(after, 'groceries', 'income').length, 0);
  assert.equal(filterTxs(after, '', 'all')[0].id, 'x');
});
console.log(`\n${n}/${n} checks passed`);
