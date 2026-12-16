# Jzdan

A personal finance tracker for students: record income and expenses, set a monthly spending limit and see where the money goes.

**Live app:** https://mahmoodkosrat.github.io/jzdan-app/

Built with React Native, Expo SDK 58, Expo Router and TypeScript, as coursework for CSE304 Human Computer Interface.

## Features
- Add income and expenses with a category, date and optional note
- Search, filter and delete transactions
- Set a monthly spending limit and see how much is left
- Spending by category for any month, with amounts and percentages
- In-app budget reminders from 80% of the limit
- IQD or USD (fixed demo rate of 1 USD = 1,310 IQD), light or dark theme

## Usage
1. Tap **Add transaction** to record income or an expense.
2. Open **Budget** to set a monthly limit.
3. Open **Stats** to see spending by category, and **Transactions** for the full history.
4. To try the app with sample data, open **Settings → Load demo data** (shown while there are no transactions).

Data is stored only on your device (localStorage on the web). There is no account or server.

## Installation
You need Node.js 22.18 or newer.

```bash
npm install
npx expo start
```

Press `w` for the browser, or scan the QR code with Expo Go on a phone on the same Wi-Fi.
The web build is served under `/jzdan-app` (`experiments.baseUrl` in `app.json`), so the local URL is http://localhost:8081/jzdan-app.

## Development
```bash
npm run check   # money and date logic tests + TypeScript
npx expo lint
npx expo export -p web   # production web build in dist/
```

To deploy to GitHub Pages, publish the contents of `dist/` to the `gh-pages` branch, plus a `404.html` (a copy of `index.html`) and an empty `.nojekyll`.

## Project structure
| Path | What it is |
|---|---|
| `src/app/` | One file per screen (Expo Router) |
| `src/components/ui.tsx` | Buttons, fields, chips, cards, bottom navigation |
| `src/constants/brand.ts` | Colours, font, type scale, radii |
| `src/data/calc.ts` | Totals, budget maths, currency and date logic |
| `src/store/store.tsx` | App state, saved with AsyncStorage |
