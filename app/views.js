// Kitchen Table — one render function per page, plus the shared pieces
// (month switcher, stat cards, transaction rows) every page reuses.

import { ACCOUNTS, BILLS, CATEGORIES } from "./data.js";
import { escapeHtml, progressBar, spendingDonut, cashflowBars } from "./charts.js";
import {
  availableMonths,
  budgetRows,
  categoryById,
  formatMoney,
  formatMoneyShort,
  isBillPaid,
  monthLabel,
  monthOf,
  monthTotals,
  savingsRate,
  shiftMonth,
  shortMonthLabel,
  state,
  transactionsIn,
} from "./store.js";

export function monthSwitcher() {
  const months = availableMonths();
  const current = state.month;
  const prev = shiftMonth(current, -1);
  const next = shiftMonth(current, 1);
  const canPrev = months.includes(prev);
  const canNext = months.includes(next);
  return `<div class="month-switcher" role="group" aria-label="Choose a month">
    <button type="button" data-month-shift="-1" ${canPrev ? "" : "disabled"} aria-label="Previous month">← Prev</button>
    <strong>${monthLabel(current)}</strong>
    <button type="button" data-month-shift="1" ${canNext ? "" : "disabled"} aria-label="Next month">Next →</button>
  </div>`;
}

function statCard(label, value, sub) {
  return `<div class="stat-card"><p class="stat-label">${label}</p><p class="stat-value">${value}</p><p class="stat-sub">${sub}</p></div>`;
}

function accountList() {
  const total = ACCOUNTS.reduce((sum, a) => sum + a.balance, 0);
  const rows = ACCOUNTS.map(
    (a) => `<li><div><strong>${escapeHtml(a.name)}</strong><span>${escapeHtml(a.holder)} · ${escapeHtml(a.note)}</span></div><strong>${formatMoney(a.balance)}</strong></li>`,
  ).join("");
  return `<section class="card accounts-card"><h2>Accounts</h2><p class="card-note">Balances as of November 28, 2026</p><ul class="account-rows">${rows}</ul><p class="account-total"><span>All accounts</span><strong>${formatMoney(total)}</strong></p></section>`;
}

function transactionRows(list) {
  if (list.length === 0) {
    return `<p class="empty-note">Nothing here yet. Add the first one with the form below — it will show up here at once.</p>`;
  }
  return `<table class="tx-table"><thead><tr><th scope="col">Date</th><th scope="col">What</th><th scope="col">Category</th><th scope="col">Account</th><th scope="col" class="num">Amount</th><th scope="col"><span class="visually-hidden">Delete</span></th></tr></thead><tbody>${list
    .map((t) => {
      const cat = categoryById(t.category);
      const account = ACCOUNTS.find((a) => a.id === t.account);
      return `<tr>
        <td data-label="Date">${t.date.slice(5).replace("-", "/")}</td>
        <td data-label="What">${escapeHtml(t.description)}</td>
        <td data-label="Category"><span class="chip" style="--chip:${cat.color}">${cat.name}</span></td>
        <td data-label="Account">${account ? escapeHtml(account.name) : "—"}</td>
        <td data-label="Amount" class="num ${t.amount < 0 ? "is-out" : "is-in"}">${formatMoney(t.amount)}</td>
        <td><button type="button" class="delete-btn" data-delete-id="${t.id}" aria-label="Delete ${escapeHtml(t.description)}">Remove</button></td>
      </tr>`;
    })
    .join("")}</tbody></table>`;
}

function addTransactionForm() {
  const month = state.month;
  const categoryOptions = CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
  const accountOptions = ACCOUNTS.map((a) => `<option value="${a.id}">${escapeHtml(a.name)}</option>`).join("");
  return `<section class="card form-card"><h2>Add a transaction</h2>
    <form id="add-tx" novalidate>
      <div class="form-grid">
        <label>Date<input type="date" name="date" value="${month}-15" min="2026-06-01" max="2026-11-30" required></label>
        <label class="wide">What was it?<input type="text" name="description" placeholder="e.g. GreenMart groceries" maxlength="80" required></label>
        <label>Category<select name="category">${categoryOptions}</select></label>
        <label>Account<select name="account">${accountOptions}</select></label>
        <label>Amount<input type="number" name="amount" inputmode="decimal" min="0.01" step="0.01" placeholder="0.00" required></label>
        <fieldset class="type-pick"><legend>Kind</legend>
          <label><input type="radio" name="kind" value="spending" checked> Spending</label>
          <label><input type="radio" name="kind" value="income"> Income</label>
        </fieldset>
      </div>
      <p class="form-message" role="status"></p>
      <button type="submit" class="btn">Add it to the ledger</button>
    </form></section>`;
}

// ---- Dashboard ----

export function renderDashboard() {
  const month = state.month;
  const totals = monthTotals(month);
  const rows = budgetRows(month);
  const donutSlices = rows
    .filter((r) => r.category !== "savings")
    .map((r) => ({ label: categoryById(r.category).name, value: r.spent, color: categoryById(r.category).color }));
  const snapshot = [...rows].sort((a, b) => b.pct - a.pct).slice(0, 5);
  const recent = transactionsIn(month).slice(0, 6);
  const unpaid = BILLS.filter((b) => !isBillPaid(month, b.id)).sort((a, b) => a.dueDay - b.dueDay);
  const goalSnapshot = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 2);

  return `<div class="page-head"><div><h1>Good evening, Maya &amp; Daniel</h1><p class="lede">Here's where the household stands in ${monthLabel(month)}.</p></div>${monthSwitcher()}</div>
  <div class="stats">
    ${statCard("Money in", formatMoney(totals.income), "Paychecks, both of you")}
    ${statCard("Money out", formatMoney(-totals.spending), "Everything except savings")}
    ${statCard("Left to spend", formatMoney(totals.left), totals.left >= 0 ? "After spending and savings" : "Over plan — see Budgets")}
    ${statCard("Saved this month", `${formatMoney(totals.setAside)} · ${savingsRate(month)}%`, "Share of income set aside")}
  </div>
  <div class="two-col">
    <section class="card"><h2>Where the money went</h2>${spendingDonut(donutSlices, totals.spending)}</section>
    <section class="card"><h2>Budgets to watch</h2><ul class="budget-mini">${snapshot
      .map((r) => {
        const cat = categoryById(r.category);
        return `<li><div class="mini-top"><span><i class="dot" style="background:${cat.color}"></i>${cat.name}</span><span>${formatMoney(r.spent)} of ${formatMoney(r.limit)}</span></div>${progressBar(r.pct)}<p class="mini-status">${r.over ? `Over by ${formatMoney(-r.remaining)}` : `${formatMoney(r.remaining)} left · ${r.pct}% used`}</p></li>`;
      })
      .join("")}</ul><p><a class="text-link" href="#/budgets">See every budget →</a></p></section>
  </div>
  <div class="two-col">
    ${accountList()}
    <section class="card"><h2>Recent activity</h2>${transactionRows(recent)}<p><a class="text-link" href="#/transactions">All ${transactionsIn(month).length} transactions in ${shortMonthLabel(month)} →</a></p></section>
  </div>
  <div class="two-col">
    <section class="card"><h2>Bills still to pay</h2>
      ${unpaid.length === 0 ? `<p class="empty-note">Every bill for ${monthLabel(month)} is paid. Nicely done.</p>` : `<ul class="bill-mini">${unpaid.slice(0, 3).map((b) => `<li><div><strong>${escapeHtml(b.name)}</strong><span>Due ${monthLabel(month).split(" ")[0]} ${b.dueDay}</span></div><strong>${formatMoney(-b.amount)}</strong></li>`).join("")}</ul><p><a class="text-link" href="#/bills">All bills →</a></p>`}
    </section>
    <section class="card"><h2>Goals on track</h2><ul class="goal-mini">${goalSnapshot
      .map((g) => {
        const pct = Math.round((g.saved / g.target) * 100);
        return `<li><div class="mini-top"><span>${escapeHtml(g.name)}</span><span>${formatMoney(g.saved)} of ${formatMoney(g.target)}</span></div>${progressBar(pct)}<p class="mini-status">${pct}% there</p></li>`;
      })
      .join("")}</ul><p><a class="text-link" href="#/goals">All goals →</a></p></section>
  </div>
  <p class="footnote">Sample data for a fictional family, kept in this browser only. Change anything — add a transaction, pay a bill, fund a goal — and every total on every page updates.</p>`;
}

// ---- Transactions ----

export function renderTransactions(filters) {
  const month = state.month;
  let list = transactionsIn(month);
  const totals = monthTotals(month);
  if (filters.category !== "all") list = list.filter((t) => t.category === filters.category);
  if (filters.kind === "spending") list = list.filter((t) => t.amount < 0);
  if (filters.kind === "income") list = list.filter((t) => t.amount > 0);
  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter((t) => t.description.toLowerCase().includes(q));
  }
  const shownOut = list.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
  const shownIn = list.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);

  return `<div class="page-head"><div><h1>Transactions</h1><p class="lede">Every dollar in and out, in ${monthLabel(month)}.</p></div>${monthSwitcher()}</div>
  <section class="card filter-card"><form id="tx-filters">
    <label>Search<input type="search" name="search" value="${escapeHtml(filters.search)}" placeholder="Search descriptions"></label>
    <label>Category<select name="category"><option value="all">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${filters.category === c.id ? "selected" : ""}>${c.name}</option>`).join("")}</select></label>
    <label>Kind<select name="kind"><option value="all" ${filters.kind === "all" ? "selected" : ""}>Spending &amp; income</option><option value="spending" ${filters.kind === "spending" ? "selected" : ""}>Spending only</option><option value="income" ${filters.kind === "income" ? "selected" : ""}>Income only</option></select></label>
    <button type="submit" class="btn btn-quiet">Apply filters</button>
  </form></section>
  <section class="card"><h2>${list.length} transaction${list.length === 1 ? "" : "s"} shown</h2>${transactionRows(list)}
  <p class="totals-line"><span>Shown: <strong class="is-out">${formatMoney(-shownOut)}</strong> out · <strong class="is-in">${formatMoney(shownIn)}</strong> in</span><span>Whole month: <strong class="is-out">${formatMoney(-totals.spending)}</strong> out · <strong class="is-in">${formatMoney(totals.income)}</strong> in</span></p></section>
  ${addTransactionForm()}`;
}

// ---- Budgets ----

export function renderBudgets() {
  const month = state.month;
  const rows = budgetRows(month);
  const planned = rows.reduce((s, r) => s + r.limit, 0);
  const spent = rows.reduce((s, r) => s + r.spent, 0);
  return `<div class="page-head"><div><h1>Budgets</h1><p class="lede">The plan for ${monthLabel(month)}, against what really happened. Limits are editable — change one and it saves.</p></div>${monthSwitcher()}</div>
  <div class="stats">
    ${statCard("Planned", formatMoney(planned), "All limits added up")}
    ${statCard("Used", formatMoney(spent), "Spending plus money set aside")}
    ${statCard("Still planned", formatMoney(planned - spent), planned - spent >= 0 ? "Room left in the plan" : "Over the whole plan")}
  </div>
  <div class="budget-grid">${rows
    .map((r) => {
      const cat = categoryById(r.category);
      return `<section class="card budget-card"><h2><i class="dot" style="background:${cat.color}"></i>${cat.name}</h2>
      <p class="budget-figures"><strong>${formatMoney(r.spent)}</strong> of <label class="limit-edit">$<input type="number" min="0" step="10" value="${r.limit}" data-budget-limit="${r.category}" aria-label="${cat.name} monthly limit"></label></p>
      ${progressBar(r.pct)}
      <p class="mini-status">${r.over ? `Over by ${formatMoney(-r.remaining)} — the plan needs a look.` : r.remaining === 0 ? "Exactly on the limit." : `${formatMoney(r.remaining)} left · ${r.pct}% used`}</p>
      <p><a class="text-link" href="#/transactions">See ${cat.name.toLowerCase()} spending →</a></p></section>`;
    })
    .join("")}</div>`;
}

// ---- Goals ----

export function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `<div class="page-head"><div><h1>Savings goals</h1><p class="lede">What the family is saving toward, and how close each goal is.</p></div></div>
  <div class="stats">${statCard("Set aside across goals", formatMoney(totalSaved), `Of ${formatMoney(totalTarget)} planned in total`)}${statCard("Closest goal", (() => {
    const best = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
    return `${Math.round((best.saved / best.target) * 100)}% — ${best.name}`;
  })(), "Nearest to its target")}</div>
  <div class="goal-grid">${state.goals
    .map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      const left = g.target - g.saved;
      const reached = left <= 0;
      return `<section class="card goal-card"><h2>${escapeHtml(g.name)}</h2><p class="card-note">${escapeHtml(g.note)}</p>
      <p class="goal-figures"><strong>${formatMoney(g.saved)}</strong> of ${formatMoney(g.target)}</p>
      ${progressBar(pct)}
      <p class="mini-status">${reached ? "Goal reached — time to celebrate, then pick the next one." : `${formatMoney(left)} to go · ${pct}% · target ${g.targetDate}`}</p>
      <form class="goal-add" data-goal-form="${g.id}">
        <label>Amount $<input type="number" name="amount" min="1" step="1" value="50" required aria-label="Amount to add to ${escapeHtml(g.name)}"></label>
        <button type="button" class="btn btn-quiet" data-goal-quick="25">+$25</button>
        <button type="button" class="btn btn-quiet" data-goal-quick="100">+$100</button>
        <button type="submit" class="btn">Add funds</button>
      </form>
      <p class="form-message" role="status"></p></section>`;
    })
    .join("")}</div>`;
}

// ---- Bills ----

export function renderBills() {
  const month = state.month;
  const paid = BILLS.filter((b) => isBillPaid(month, b.id));
  const unpaid = BILLS.filter((b) => !isBillPaid(month, b.id));
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const nextMonth = shiftMonth(month, 1);
  const nextTotal = BILLS.reduce((s, b) => s + b.amount, 0);
  return `<div class="page-head"><div><h1>Bills</h1><p class="lede">The repeating bills for ${monthLabel(month)}. Tick one paid and the totals update.</p></div>${monthSwitcher()}</div>
  <div class="stats">
    ${statCard("Paid", `${paid.length} of ${BILLS.length}`, "Bills settled this month")}
    ${statCard("Still to pay", formatMoney(unpaidTotal), unpaid.length === 0 ? "Nothing left — all settled" : `${unpaid.length} bill${unpaid.length === 1 ? "" : "s"} open`)}
    ${statCard("Next month", formatMoney(nextTotal), `${shortMonthLabel(nextMonth)}: ${BILLS.length} bills, same schedule`)}
  </div>
  <section class="card"><h2>${monthLabel(month)} bills</h2><ul class="bill-rows">${[...BILLS]
    .sort((a, b) => a.dueDay - b.dueDay)
    .map((b) => {
      const done = isBillPaid(month, b.id);
      return `<li class="${done ? "is-paid" : ""}"><div><strong>${escapeHtml(b.name)}</strong><span>${escapeHtml(b.payee)} · due ${monthLabel(month).split(" ")[0]} ${b.dueDay}${b.autopay ? " · autopay" : ""}</span></div><strong>${formatMoney(-b.amount)}</strong><button type="button" class="btn ${done ? "btn-quiet" : ""}" data-bill-toggle="${b.id}">${done ? "Paid ✓ — undo" : "Mark paid"}</button></li>`;
    })
    .join("")}</ul></section>
  <p class="footnote">Bills repeat on the same day every month. Marking one paid only affects the month you are viewing.</p>`;
}

// ---- Reports ----

export function renderReports() {
  const months = availableMonths();
  const rows = months.map((m) => {
    const t = monthTotals(m);
    return { label: shortMonthLabel(m).split(" ")[0], income: t.income, spending: t.spending, setAside: t.setAside, rate: savingsRate(m) };
  });
  const month = state.month;
  const totals = monthTotals(month);
  const catRows = [...totals.byCategory.entries()]
    .map(([id, value]) => ({ cat: categoryById(id), value }))
    .sort((a, b) => b.value - a.value);
  const biggest = transactionsIn(month)
    .filter((t) => t.amount < 0 && t.category !== "savings")
    .sort((a, b) => a.amount - b.amount)[0];
  const bestMonth = [...rows].sort((a, b) => b.rate - a.rate)[0];

  return `<div class="page-head"><div><h1>Reports</h1><p class="lede">Six months of the household's money, side by side.</p></div>${monthSwitcher()}</div>
  <section class="card"><h2>Income vs spending — ${shortMonthLabel(months[0])} to ${shortMonthLabel(months[months.length - 1])}</h2>${cashflowBars(rows)}</section>
  <div class="two-col">
    <section class="card"><h2>Where ${monthLabel(month)}'s spending went</h2>
      <table class="tx-table"><thead><tr><th scope="col">Category</th><th scope="col" class="num">Spent</th><th scope="col" class="num">Share</th></tr></thead><tbody>${catRows
        .map((r) => `<tr><td><i class="dot" style="background:${r.cat.color}"></i>${r.cat.name}</td><td class="num">${formatMoney(-r.value)}</td><td class="num">${totals.spending > 0 ? Math.round((r.value / totals.spending) * 100) : 0}%</td></tr>`)
        .join("")}</tbody></table>
      <p class="totals-line"><span>Total spending</span><strong>${formatMoney(-totals.spending)}</strong></p></section>
    <section class="card"><h2>The month in numbers</h2>
      <ul class="fact-list">
        <li><span>Biggest single expense</span><strong>${biggest ? `${escapeHtml(biggest.description)} — ${formatMoney(biggest.amount)}` : "—"}</strong></li>
        <li><span>Best savings month</span><strong>${bestMonth.label} · ${bestMonth.rate}% of income set aside</strong></li>
        <li><span>Average monthly spending</span><strong>${formatMoney(-Math.round(rows.reduce((s, r) => s + r.spending, 0) / rows.length))}</strong></li>
        <li><span>Average monthly income</span><strong>${formatMoney(Math.round(rows.reduce((s, r) => s + r.income, 0) / rows.length))}</strong></li>
        <li><span>Six-month savings rate</span><strong>${Math.round((rows.reduce((s, r) => s + r.setAside, 0) / Math.max(1, rows.reduce((s, r) => s + r.income, 0))) * 100)}%</strong></li>
      </ul>
      <button type="button" class="btn" id="export-csv">Download ${shortMonthLabel(month)} as CSV</button>
      <p class="card-note">The CSV holds this month's transactions, made in the browser — nothing is sent anywhere.</p></section>
  </div>`;
}
