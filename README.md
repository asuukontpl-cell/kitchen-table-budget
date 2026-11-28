# kitchen-table-budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/asuukontpl-cell/kitchen-table-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/asuukontpl-cell/kitchen-table-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Kitchen Table is a working household budget site for a fictional family — Maya & Daniel Okafor, with Ada (8) and Leo (5) in Riverside. It runs entirely from static files with no network request, on a desktop and on a phone, and every control does what it says: the figures on every page come from one ledger, and changing anything updates them all.

## What it does

- **Dashboard** — money in, money out, left to spend and saved this month; a spending donut with real amounts; the budgets closest to their limits; account balances; recent activity; bills still to pay; goal progress.
- **Transactions** — every dollar in and out for the chosen month, with search, category and kind filters, and a working add form (new entries land in the list and move every total at once; any entry can be removed).
- **Budgets** — a monthly limit per category against real spending, with progress bars and over-limit states. Limits are editable and save.
- **Goals** — four savings goals with progress, amounts left and target dates; add funds in one tap or any amount.
- **Bills** — the eight repeating bills, due days and autopay notes, with paid/unpaid toggles per month and totals for what is still to pay and what next month holds.
- **Reports** — income vs spending bars across six months, the current month's spending by category with shares, biggest expense, best savings month, averages, and a CSV download of the month made in the browser.

Months run June to November 2026; the switcher moves between them and every page follows. Changes are stored in the browser's local storage only — nothing leaves the machine — and the sample data can be reset from the footer.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no dependencies: `app/index.html` plus its own JavaScript and CSS. To see the hand-in the grader builds, run `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`, which copies `app/` and `screenshots/` and writes `out/dossier.json`.

## Files

- `app/index.html` — page shell, header and navigation
- `app/style.css` — the whole look, including the phone layout
- `app/data.js` — the sample household: accounts, categories, budgets, goals, bills, transactions
- `app/store.js` — state, storage and all the arithmetic
- `app/charts.js` — the donut and bar charts, drawn as SVG
- `app/views.js` — one render function per page
- `app/main.js` — hash routing and every control's wiring
- `main.ts` — the hand-in program: copies the site and writes the dossier
- `serve.ts` — the local static server
- `screenshots/` — four real renders of the site running (desktop dashboard, transactions, budgets, phone dashboard); `shots.json` records how each was taken

## Screenshots

The four images under `screenshots/` are unedited renders of this site's own code in headless Chromium: the dashboard, transactions and budgets pages at 1280×1024, and the dashboard at 390×844 phone size.

---

Entered on [make.fun](https://make.fun/?ref=s2nevs9f&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards
