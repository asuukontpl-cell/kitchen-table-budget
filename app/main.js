// Kitchen Table — routing and wiring: which page shows, and what every
// control on it does. Pages are hash routes so every section is one link
// away and the back button works.

import { CATEGORIES } from "./data.js";
import { renderBills, renderBudgets, renderDashboard, renderGoals, renderReports, renderTransactions } from "./views.js";
import {
  addToGoal,
  addTransaction,
  categoryById,
  deleteTransaction,
  formatMoney,
  monthOf,
  parseAmount,
  persist,
  resetSampleData,
  setBudgetLimit,
  state,
  toggleBillPaid,
} from "./store.js";

const app = document.getElementById("app");
const navLinks = [...document.querySelectorAll(".site-nav a")];

const ROUTES = {
  "": renderDashboard,
  transactions: (filters) => renderTransactions(filters),
  budgets: renderBudgets,
  goals: renderGoals,
  bills: renderBills,
  reports: renderReports,
};

const filters = { search: "", category: "all", kind: "all" };

function currentRoute() {
  return window.location.hash.replace(/^#\/?/, "").split("?")[0];
}

function render() {
  const route = currentRoute();
  const view = ROUTES[route] ?? renderDashboard;
  app.innerHTML = route === "transactions" ? view(filters) : view();
  for (const link of navLinks) {
    const target = link.getAttribute("href").replace(/^#\/?/, "");
    if (target === route) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  bindPage(route);
  window.scrollTo(0, 0);
}

function bindPage(route) {
  // Month switcher, present on most pages.
  for (const btn of app.querySelectorAll("[data-month-shift]")) {
    btn.addEventListener("click", () => {
      const months = [...new Set(state.transactions.map((t) => monthOf(t.date)))].sort();
      const next = shiftMonthChecked(state.month, Number(btn.dataset.monthShift), months);
      if (next) {
        state.month = next;
        persist();
        render();
      }
    });
  }

  // Deleting a transaction, from any list that shows one.
  for (const btn of app.querySelectorAll("[data-delete-id]")) {
    btn.addEventListener("click", () => {
      deleteTransaction(btn.dataset.deleteId);
      render();
    });
  }

  if (route === "transactions") bindTransactionsPage();
  if (route === "budgets") bindBudgetsPage();
  if (route === "goals") bindGoalsPage();
  if (route === "bills") bindBillsPage();
  if (route === "reports") bindReportsPage();
}

function shiftMonthChecked(month, delta, months) {
  const [year, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(year, m - 1 + delta, 1));
  const next = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  return months.includes(next) ? next : null;
}

function bindTransactionsPage() {
  const filterForm = document.getElementById("tx-filters");
  filterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(filterForm);
    filters.search = String(data.get("search") ?? "").trim();
    filters.category = String(data.get("category") ?? "all");
    filters.kind = String(data.get("kind") ?? "all");
    render();
  });

  const form = document.getElementById("add-tx");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const message = form.querySelector(".form-message");
    const description = String(data.get("description") ?? "").trim();
    const amount = parseAmount(String(data.get("amount") ?? ""));
    const date = String(data.get("date") ?? "");
    const kind = String(data.get("kind") ?? "spending");
    if (!description || amount === null || amount <= 0 || !date) {
      message.textContent = "Give it a description, a date and an amount over $0, and it will be added.";
      return;
    }
    addTransaction({
      date,
      description,
      category: String(data.get("category")),
      account: String(data.get("account")),
      amount: kind === "income" ? Math.abs(amount) : -Math.abs(amount),
    });
    state.month = monthOf(date);
    render();
    const note = app.querySelector("#add-tx .form-message");
    if (note) note.textContent = `Added: ${description} — ${formatMoney(kind === "income" ? amount : -amount)}.`;
  });
}

function bindBudgetsPage() {
  for (const input of app.querySelectorAll("[data-budget-limit]")) {
    input.addEventListener("change", () => {
      const value = parseAmount(input.value);
      if (value === null || value < 0) {
        render();
        return;
      }
      setBudgetLimit(input.dataset.budgetLimit, Math.round(value));
      render();
    });
  }
}

function bindGoalsPage() {
  for (const form of app.querySelectorAll("[data-goal-form]")) {
    const goalId = form.dataset.goalForm;
    const amountInput = form.querySelector('input[name="amount"]');
    const note = form.parentElement.querySelector(".form-message");
    for (const quick of form.querySelectorAll("[data-goal-quick]")) {
      quick.addEventListener("click", () => {
        addToGoal(goalId, Number(quick.dataset.goalQuick));
        render();
      });
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const amount = parseAmount(amountInput.value);
      if (amount === null || amount <= 0) {
        note.textContent = "Enter an amount over $0 to add to this goal.";
        return;
      }
      addToGoal(goalId, amount);
      render();
    });
  }
}

function bindBillsPage() {
  for (const btn of app.querySelectorAll("[data-bill-toggle]")) {
    btn.addEventListener("click", () => {
      toggleBillPaid(state.month, btn.dataset.billToggle);
      render();
    });
  }
}

function bindReportsPage() {
  const btn = document.getElementById("export-csv");
  btn.addEventListener("click", () => {
    const rows = state.transactions
      .filter((t) => monthOf(t.date) === state.month)
      .sort((a, b) => (a.date < b.date ? -1 : 1));
    const lines = ["Date,Description,Category,Account,Amount"];
    for (const t of rows) {
      lines.push([t.date, `"${t.description.replace(/"/g, '""')}"`, categoryById(t.category).name, t.account, t.amount.toFixed(2)].join(","));
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kitchen-table-${state.month}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });
}

document.getElementById("reset-data").addEventListener("click", () => {
  resetSampleData();
  render();
});

window.addEventListener("hashchange", render);
render();
