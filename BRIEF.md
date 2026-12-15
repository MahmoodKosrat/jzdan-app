# Jzdan: Lab 8 brief

## Context
- **App:** Jzdan, a personal finance tracker for students and young adults on a limited budget. "Know where your money goes. Stay in control of your budget."
- **Stack:** Expo SDK 58, React Native 0.88, React 19.3, Expo Router 58, TypeScript 6. Local persistence with AsyncStorage (localStorage on web). No backend, no login.
- **Layout:** routes in `src/app/`, shared UI in `src/components/ui.tsx`, tokens in `src/constants/brand.ts`, money logic in `src/data/calc.ts`, state in `src/store/store.tsx`.
- **Source of truth:** the Lab 7 Figma exports in `../design/` (390 x 844 frames).

## Tasks
- **Task 1 · Track spending:** Dashboard → Add Transaction → (error → fix) → Saving… → Transaction saved → History (search, filter, empty state, delete).
- **Task 2 · Set a budget and review spending:** Budget → Save monthly budget → Your budget is set → Statistics → Settings.

## Figma screen → code
| Figma export | Route / state |
|---|---|
| 01 Welcome | `/` |
| 02 Dashboard | `/dashboard` |
| 03 Add Transaction | `/add` |
| 04 Add Transaction - error | `/add`, after Save with invalid input |
| 05 Add Transaction - filled | `/add`, with valid input |
| 06 Saving transaction | `/add`, loading state (1400 ms) |
| 07 Transaction saved | `/saved?id=…` |
| 08 History | `/history` |
| 09 History - empty | `/history`, when search or filter matches nothing |
| 10 Budget | `/budget` |
| 11 Budget saved | `/budget-saved` |
| 12 Statistics | `/stats` |
| 13 Settings | `/settings` |

## Brand
- Primary `#0F766E`, Primary Dark `#115E59`, Primary Soft `#E6F4F1`, Background `#F7F8FA`, Surface `#FFFFFF`, Ink `#172B2A`, Muted `#52635F`, Line `#DDE5E2`, Warm `#F2C66D`, Success `#166534`, Error `#B42318`.
- Font: Inter 400 / 500 / 600 / 700. Icons: Lucide (ISC licence), the set used in Figma.
- 20 px page padding, 16-24 px radii, 56 px buttons and inputs, taps at least 44 px.

## Data
A new user starts with no transactions and no budget. The Figma sample data is optional (Settings → Load demo data, dated in the current month):
income 1,200,000 IQD, expenses 350,000 IQD, balance 850,000 IQD, budget 500,000 IQD.
Food 140,000, Transport 85,000, Shopping 75,000, Bills 50,000.
Every total is calculated from the transactions; none is stored.

## Peer evaluation fixes to implement
1. Real keyboard typing in amount, note, search and budget fields.
2. Delete a transaction, with a confirmation dialog.
3. Statistics show the amount and the percentage for every category.
4. Settings really change the app: currency for input and display, light/dark theme, in-app budget reminders.
5. Add an Electronics expense category.
- Deferred: more currencies (euro, pound).

## Rules
- Match the Figma exports. No extra screens or unrelated features.
- Errors say how to recover and never rely on colour alone (icon + text).
- Every non-root screen has a way back.
- Before calling anything done: `npm run check` and `npx expo lint` pass, and both tasks work in a real browser.
