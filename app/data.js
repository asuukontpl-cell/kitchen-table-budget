// Kitchen Table — seed data for the Okafor household.
// Every figure is invented sample data for a fictional family. Amounts are
// in US dollars. Expenses are negative, income is positive.

export const HOUSEHOLD = {
  name: "The Okafor Family",
  members: "Maya & Daniel, with Ada (8) and Leo (5)",
  city: "Riverside",
  currency: "USD",
  // First month with full transaction detail, and the month the site opens on.
  firstMonth: "2026-06",
  currentMonth: "2026-11",
};

export const ACCOUNTS = [
  { id: "checking", name: "Joint Checking", holder: "First Community Bank", balance: 2418.6, note: "Everyday spending" },
  { id: "savings", name: "Joint Savings", holder: "First Community Bank", balance: 8940.0, note: "Emergency fund lives here" },
  { id: "personal", name: "Maya's Personal", holder: "Credit Union", balance: 612.4, note: "Fun money, no questions asked" },
  { id: "cash", name: "Cash Envelope", holder: "Kitchen drawer", balance: 180.0, note: "Groceries top-up cash" },
];

export const CATEGORIES = [
  { id: "housing", name: "Housing", color: "#2f5d3a" },
  { id: "groceries", name: "Groceries", color: "#c96f4a" },
  { id: "dining", name: "Dining out", color: "#d9a441" },
  { id: "transport", name: "Transport", color: "#4a7fa5" },
  { id: "utilities", name: "Utilities", color: "#7a6ba5" },
  { id: "kids", name: "Kids & school", color: "#5a9e7b" },
  { id: "health", name: "Health", color: "#b45a6e" },
  { id: "fun", name: "Fun & treats", color: "#8a7a3c" },
  { id: "household", name: "Household", color: "#6b7f6e" },
  { id: "savings", name: "Savings", color: "#2f5d3a" },
  { id: "income", name: "Income", color: "#2f5d3a" },
];

// Monthly spending limits. "Savings" is money set aside, not spending.
export const BUDGETS = [
  { category: "housing", limit: 1450 },
  { category: "groceries", limit: 650 },
  { category: "dining", limit: 180 },
  { category: "transport", limit: 320 },
  { category: "utilities", limit: 240 },
  { category: "kids", limit: 300 },
  { category: "health", limit: 150 },
  { category: "fun", limit: 120 },
  { category: "household", limit: 160 },
  { category: "savings", limit: 800 },
];

export const GOALS = [
  { id: "emergency", name: "Emergency fund", target: 10000, saved: 8940, targetDate: "2027-06", note: "Six months of essentials, kept in Joint Savings." },
  { id: "trip", name: "Summer road trip", target: 2400, saved: 1150, targetDate: "2027-07", note: "Two weeks down the coast, campsites included." },
  { id: "roof", name: "New roof", target: 6000, saved: 2300, targetDate: "2027-11", note: "Quotes in hand; the south slope leaks every spring." },
  { id: "school", name: "School fund", target: 1200, saved: 640, targetDate: "2027-08", note: "Ada's violin rental and Leo's after-school club." },
];

// Bills repeat every month on their due day. Paid state is kept per month.
export const BILLS = [
  { id: "mortgage", name: "Mortgage", payee: "First Community Bank", amount: 1450, dueDay: 1, autopay: true },
  { id: "gym", name: "Gym membership", payee: "Riverside Fitness", amount: 45, dueDay: 3, autopay: true },
  { id: "electric", name: "Electric", payee: "City Power", amount: 132, dueDay: 6, autopay: false },
  { id: "streaming", name: "Streaming", payee: "StreamCo", amount: 18, dueDay: 9, autopay: true },
  { id: "internet", name: "Internet", payee: "NorthLink", amount: 79, dueDay: 15, autopay: true },
  { id: "phones", name: "Phone plans", payee: "CellOne", amount: 118, dueDay: 15, autopay: true },
  { id: "insurance", name: "Home insurance", payee: "SafeHarbor Mutual", amount: 210, dueDay: 20, autopay: false },
  { id: "water", name: "Water", payee: "City Water", amount: 64, dueDay: 22, autopay: false },
];

// Which bills were already paid in each month (before the site's sample "today").
export const BILLS_PAID_SEED = {
  "2026-06": ["mortgage", "gym", "electric", "streaming", "internet", "phones", "insurance", "water"],
  "2026-07": ["mortgage", "gym", "electric", "streaming", "internet", "phones", "insurance", "water"],
  "2026-08": ["mortgage", "gym", "electric", "streaming", "internet", "phones", "insurance", "water"],
  "2026-09": ["mortgage", "gym", "electric", "streaming", "internet", "phones", "insurance", "water"],
  "2026-10": ["mortgage", "gym", "electric", "streaming", "internet", "phones", "insurance", "water"],
  "2026-11": ["mortgage", "gym", "electric", "streaming", "internet", "phones", "water"],
};

// id, date, description, category, account, amount (negative = spent)
export const TRANSACTIONS = [
  // ---- June 2026 ----
  { id: "t-j01", date: "2026-06-01", description: "Mortgage — First Community Bank", category: "housing", account: "checking", amount: -1450 },
  { id: "t-j02", date: "2026-06-02", description: "Maya's paycheck", category: "income", account: "checking", amount: 3420 },
  { id: "t-j03", date: "2026-06-04", description: "Daniel's paycheck", category: "income", account: "checking", amount: 2930 },
  { id: "t-j04", date: "2026-06-05", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -141.2 },
  { id: "t-j05", date: "2026-06-08", description: "Electric — City Power", category: "utilities", account: "checking", amount: -128.44 },
  { id: "t-j06", date: "2026-06-12", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -118.9 },
  { id: "t-j07", date: "2026-06-15", description: "Internet — NorthLink", category: "utilities", account: "checking", amount: -79 },
  { id: "t-j08", date: "2026-06-18", description: "Gas + bus passes", category: "transport", account: "checking", amount: -156 },
  { id: "t-j09", date: "2026-06-21", description: "Takeout Thai", category: "dining", account: "checking", amount: -54.3 },
  { id: "t-j10", date: "2026-06-25", description: "Transfer to savings", category: "savings", account: "savings", amount: -800 },
  // ---- July 2026 ----
  { id: "t-u01", date: "2026-07-01", description: "Mortgage — First Community Bank", category: "housing", account: "checking", amount: -1450 },
  { id: "t-u02", date: "2026-07-02", description: "Maya's paycheck", category: "income", account: "checking", amount: 3420 },
  { id: "t-u03", date: "2026-07-04", description: "Daniel's paycheck", category: "income", account: "checking", amount: 2930 },
  { id: "t-u04", date: "2026-07-06", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -152.75 },
  { id: "t-u05", date: "2026-07-09", description: "Electric — City Power", category: "utilities", account: "checking", amount: -141.1 },
  { id: "t-u06", date: "2026-07-13", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -104.6 },
  { id: "t-u07", date: "2026-07-16", description: "Kids' summer camp week", category: "kids", account: "checking", amount: -185 },
  { id: "t-u08", date: "2026-07-19", description: "Gas + car wash", category: "transport", account: "checking", amount: -98 },
  { id: "t-u09", date: "2026-07-23", description: "Dentist copay — Leo", category: "health", account: "checking", amount: -45 },
  { id: "t-u10", date: "2026-07-25", description: "Transfer to savings", category: "savings", account: "savings", amount: -800 },
  // ---- August 2026 ----
  { id: "t-a01", date: "2026-08-01", description: "Mortgage — First Community Bank", category: "housing", account: "checking", amount: -1450 },
  { id: "t-a02", date: "2026-08-02", description: "Maya's paycheck", category: "income", account: "checking", amount: 3420 },
  { id: "t-a03", date: "2026-08-04", description: "Daniel's paycheck", category: "income", account: "checking", amount: 2930 },
  { id: "t-a04", date: "2026-08-05", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -133.4 },
  { id: "t-a05", date: "2026-08-08", description: "Electric — City Power", category: "utilities", account: "checking", amount: -149.8 },
  { id: "t-a06", date: "2026-08-12", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -121.3 },
  { id: "t-a07", date: "2026-08-15", description: "Internet — NorthLink", category: "utilities", account: "checking", amount: -79 },
  { id: "t-a08", date: "2026-08-17", description: "School shoes — Ada", category: "kids", account: "checking", amount: -64.99 },
  { id: "t-a09", date: "2026-08-20", description: "Birthday dinner out", category: "dining", account: "checking", amount: -87.4 },
  { id: "t-a10", date: "2026-08-25", description: "Transfer to savings", category: "savings", account: "savings", amount: -800 },
  // ---- September 2026 ----
  { id: "t-s01", date: "2026-09-01", description: "Mortgage — First Community Bank", category: "housing", account: "checking", amount: -1450 },
  { id: "t-s02", date: "2026-09-02", description: "Maya's paycheck", category: "income", account: "checking", amount: 3420 },
  { id: "t-s03", date: "2026-09-04", description: "Daniel's paycheck", category: "income", account: "checking", amount: 2930 },
  { id: "t-s04", date: "2026-09-05", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -129.85 },
  { id: "t-s05", date: "2026-09-08", description: "Electric — City Power", category: "utilities", account: "checking", amount: -131.6 },
  { id: "t-s06", date: "2026-09-11", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -107.2 },
  { id: "t-s07", date: "2026-09-14", description: "Gas + bus passes", category: "transport", account: "checking", amount: -142 },
  { id: "t-s08", date: "2026-09-18", description: "Pizza night", category: "dining", account: "checking", amount: -44.75 },
  { id: "t-s09", date: "2026-09-21", description: "Pharmacy", category: "health", account: "checking", amount: -31.5 },
  { id: "t-s10", date: "2026-09-25", description: "Transfer to savings", category: "savings", account: "savings", amount: -800 },
  // ---- October 2026 ----
  { id: "t-o01", date: "2026-10-01", description: "Mortgage — First Community Bank", category: "housing", account: "checking", amount: -1450 },
  { id: "t-o02", date: "2026-10-02", description: "Maya's paycheck", category: "income", account: "checking", amount: 3420 },
  { id: "t-o03", date: "2026-10-04", description: "Daniel's paycheck", category: "income", account: "checking", amount: 2930 },
  { id: "t-o04", date: "2026-10-05", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -136.5 },
  { id: "t-o05", date: "2026-10-08", description: "Electric — City Power", category: "utilities", account: "checking", amount: -127.9 },
  { id: "t-o06", date: "2026-10-11", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -119.8 },
  { id: "t-o07", date: "2026-10-13", description: "Car inspection + gas", category: "transport", account: "checking", amount: -171 },
  { id: "t-o08", date: "2026-10-16", description: "School supplies", category: "kids", account: "checking", amount: -58.4 },
  { id: "t-o09", date: "2026-10-19", description: "Takeout tacos", category: "dining", account: "checking", amount: -49.6 },
  { id: "t-o10", date: "2026-10-22", description: "Water — City Water", category: "utilities", account: "checking", amount: -61.2 },
  { id: "t-o11", date: "2026-10-25", description: "Transfer to savings", category: "savings", account: "savings", amount: -800 },
  // ---- November 2026 (the month the site opens on) ----
  { id: "t-n01", date: "2026-11-01", description: "Mortgage — First Community Bank", category: "housing", account: "checking", amount: -1450 },
  { id: "t-n02", date: "2026-11-02", description: "Maya's paycheck", category: "income", account: "checking", amount: 3420 },
  { id: "t-n03", date: "2026-11-03", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -128.4 },
  { id: "t-n04", date: "2026-11-04", description: "Daniel's paycheck", category: "income", account: "checking", amount: 2930 },
  { id: "t-n05", date: "2026-11-06", description: "Electric — City Power", category: "utilities", account: "checking", amount: -132.18 },
  { id: "t-n06", date: "2026-11-07", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -96.75 },
  { id: "t-n07", date: "2026-11-08", description: "Gas + bus passes", category: "transport", account: "checking", amount: -84 },
  { id: "t-n08", date: "2026-11-09", description: "Pizza night", category: "dining", account: "checking", amount: -46.5 },
  { id: "t-n09", date: "2026-11-11", description: "Kids' shoes", category: "kids", account: "checking", amount: -72.99 },
  { id: "t-n10", date: "2026-11-12", description: "Pharmacy", category: "health", account: "checking", amount: -38.2 },
  { id: "t-n11", date: "2026-11-14", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -112.6 },
  { id: "t-n12", date: "2026-11-15", description: "Internet — NorthLink", category: "utilities", account: "checking", amount: -79 },
  { id: "t-n13", date: "2026-11-16", description: "Movie + popcorn", category: "fun", account: "checking", amount: -34 },
  { id: "t-n14", date: "2026-11-18", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -88.35 },
  { id: "t-n15", date: "2026-11-19", description: "Car oil change", category: "transport", account: "checking", amount: -96 },
  { id: "t-n16", date: "2026-11-21", description: "Takeout Thai", category: "dining", account: "checking", amount: -58.75 },
  { id: "t-n17", date: "2026-11-22", description: "Water — City Water", category: "utilities", account: "checking", amount: -64.3 },
  { id: "t-n18", date: "2026-11-23", description: "School supplies", category: "kids", account: "checking", amount: -41.6 },
  { id: "t-n19", date: "2026-11-24", description: "GreenMart groceries", category: "groceries", account: "checking", amount: -86.9 },
  { id: "t-n20", date: "2026-11-25", description: "Transfer to savings", category: "savings", account: "savings", amount: -800 },
  { id: "t-n21", date: "2026-11-26", description: "Takeout tacos", category: "dining", account: "checking", amount: -52.8 },
  { id: "t-n22", date: "2026-11-27", description: "Detergent + cleaning", category: "household", account: "checking", amount: -47.25 },
  { id: "t-n23", date: "2026-11-28", description: "Farmers market", category: "groceries", account: "checking", amount: -24.5 },
];
