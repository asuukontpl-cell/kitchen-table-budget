// Kitchen Table — state, persistence and the arithmetic behind every page.
// Owns the month being viewed, the transaction list, goal balances, bill
// payment state and budget limits. Everything is derived from the seed data
// plus whatever the household changes in the browser.

import { BILLS_PAID_SEED, BUDGETS, CATEGORIES, GOALS, TRANSACTIONS } from "./data.js";

const STORAGE_KEY = "kitchen-table-v1";

function loadStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveStored(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or storage blocked: the site keeps working in memory.
  }
}

function freshState() {
  return {
    month: "2026-11",
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    goals: GOALS.map((g) => ({ ...g })),
    budgets: BUDGETS.map((b) => ({ ...b })),
    billsPaid: JSON.parse(JSON.stringify(BILLS_PAID_SEED)),
  };
}

export const state = loadStored() ?? freshState();

export function persist() {
  saveStored({
    transactions: state.transactions,
    goals: state.goals,
    budgets: state.budgets,
    billsPaid: state.billsPaid,
  });
}

export function resetSampleData() {
  const fresh = freshState();
  state.month = fresh.month;
  state.transactions = fresh.transactions;
  state.goals = fresh.goals;
  state.budgets = fresh.budgets;
  state.billsPaid = fresh.billsPaid;
  persist();
}

// ---- lookups ----

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) ?? { id, name: id, color: "#6b7f6e" };
}

export function monthLabel(month) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function shortMonthLabel(month) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function monthOf(date) {
  return date.slice(0, 7);
}

export function availableMonths() {
  const months = [...new Set(state.transactions.map((t) => monthOf(t.date)))];
  return months.sort();
}

export function shiftMonth(month, delta) {
  const [year, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(year, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

// ---- money ----

export function formatMoney(amount) {
  const sign = amount < 0 ? "−" : "";
  return `${sign}$${Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatMoneyShort(amount) {
  const sign = amount < 0 ? "−" : "";
  const abs = Math.abs(amount);
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(abs >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
  return `${sign}$${Math.round(abs)}`;
}

export function parseAmount(text) {
  const cleaned = String(text).replace(/[$,\s]/g, "");
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

// ---- monthly arithmetic ----

export function transactionsIn(month) {
  return state.transactions
    .filter((t) => monthOf(t.date) === month)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function monthTotals(month) {
  let income = 0;
  let spending = 0;
  let setAside = 0;
  const byCategory = new Map();
  for (const t of state.transactions) {
    if (monthOf(t.date) !== month) continue;
    if (t.amount > 0) {
      income += t.amount;
    } else if (t.category === "savings") {
      setAside += -t.amount;
    } else {
      spending += -t.amount;
      byCategory.set(t.category, (byCategory.get(t.category) ?? 0) + -t.amount);
    }
  }
  return { income, spending, setAside, left: income - spending - setAside, byCategory };
}

export function budgetRows(month) {
  const totals = monthTotals(month);
  return state.budgets.map((b) => {
    const spent = b.category === "savings" ? totals.setAside : (totals.byCategory.get(b.category) ?? 0);
    const remaining = b.limit - spent;
    const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
    return { ...b, spent, remaining, pct, over: remaining < 0 };
  });
}

export function savingsRate(month) {
  const totals = monthTotals(month);
  if (totals.income <= 0) return 0;
  return Math.round((totals.setAside / totals.income) * 100);
}

// ---- edits ----

export function addTransaction({ date, description, category, account, amount }) {
  const id = `t-user-${Date.now().toString(36)}`;
  state.transactions.push({ id, date, description, category, account, amount });
  persist();
  return id;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  persist();
}

export function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
  persist();
}

export function setBudgetLimit(category, limit) {
  const row = state.budgets.find((b) => b.category === category);
  if (!row) return;
  row.limit = limit;
  persist();
}

export function isBillPaid(month, billId) {
  return (state.billsPaid[month] ?? []).includes(billId);
}

export function toggleBillPaid(month, billId) {
  const list = state.billsPaid[month] ?? (state.billsPaid[month] = []);
  const at = list.indexOf(billId);
  if (at >= 0) list.splice(at, 1);
  else list.push(billId);
  persist();
}
