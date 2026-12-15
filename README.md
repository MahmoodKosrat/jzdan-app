# Jzdan

A personal finance tracker for students: record income and expenses, set a monthly spending limit and see where the money goes.
CSE304 Human Computer Interface, Lab 8. Built with React Native, Expo SDK 58, Expo Router and TypeScript.

**Live app:** https://mahmoodkosrat.github.io/jzdan-app/

## Run it
You need Node.js 22.18 or newer (the self-check runs TypeScript directly in Node).

```bash
npm install
npx expo start
```

Press `w` for the browser, or scan the QR code with Expo Go on a phone on the same Wi-Fi.
The web build is configured for the `/jzdan-app` path (`experiments.baseUrl` in `app.json`), so the dev URL is http://localhost:8081/jzdan-app.

## Check it
```bash
npm run check   # money-logic self-check + TypeScript
npx expo lint
```

## Build and deploy (GitHub Pages)
```bash
npx expo export -p web
```
Publish everything inside `dist/` to the `gh-pages` branch, plus a `404.html` (a copy of `index.html`, so refreshing an inner page works) and an empty `.nojekyll`.

## Where things live
| Path | What it is |
|---|---|
| `src/app/` | One file per screen (Expo Router) |
| `src/components/ui.tsx` | Reusable parts: buttons, fields, chips, cards, bottom nav, rows |
| `src/constants/brand.ts` | Colours (light and dark), font, type scale, radii |
| `src/data/calc.ts` | Totals, budget maths, validation, sample data |
| `src/store/store.tsx` | App state, saved with AsyncStorage |
| `BRIEF.md` | The Lab 8 brief: flows, screen mapping, rules |

## Notes
- Data is stored only on the device (localStorage on web). A new user starts empty; **Settings → Load demo data** fills in the Figma sample data.
- Dashboard figures are for the current month (the balance is all-time). Statistics and Budget can show any month.
- Amounts are entered and shown in the selected currency and stored in IQD. USD uses a fixed demo rate (1 USD = 1,310 IQD).
