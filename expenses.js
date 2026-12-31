const DAILY_LIMIT = 150;
const EXPENSES_KEY = "cashkit_disaster_expenses";

const spentEl = document.getElementById("spent-today");
const remainingEl = document.getElementById("remaining-limit");
const fillEl = document.getElementById("budget-fill");
const statusEl = document.getElementById("budget-status");
const formEl = document.getElementById("expense-form");
const amountEl = document.getElementById("expense-amount");
const categoryEl = document.getElementById("expense-category");
const noteEl = document.getElementById("expense-note");
const errorEl = document.getElementById("expense-error");
const listEl = document.getElementById("expense-list");
const filterChips = document.querySelectorAll(".filter-chip");

const todayKey = new Date().toISOString().slice(0, 10);

const defaultExpenses = [
  { id: 1, category: "Food & Water", note: "Bottled drinking water (2 packs)", amount: 18.5, date: todayKey },
  { id: 2, category: "Medical", note: "Basic first-aid kit refill", amount: 24.0, date: todayKey },
];

let expenses = JSON.parse(localStorage.getItem(EXPENSES_KEY) || "null") || defaultExpenses;
let activeCategory = "All";

function formatMoney(value) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function saveExpenses() {
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
}

function renderSummary() {
  const todayExpenses = expenses.filter((e) => e.date === todayKey);
  const spent = todayExpenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = Math.max(0, DAILY_LIMIT - spent);
  const pct = Math.min(100, (spent / DAILY_LIMIT) * 100);

  spentEl.textContent = formatMoney(spent);
  remainingEl.textContent = formatMoney(remaining);
  fillEl.style.width = `${pct}%`;

  if (spent > DAILY_LIMIT) {
    fillEl.style.background = "#ef4444";
    statusEl.textContent = `Over daily limit by ${formatMoney(spent - DAILY_LIMIT)}!`;
  } else if (pct >= 80) {
    fillEl.style.background = "#f59e0b";
    statusEl.textContent = `${pct.toFixed(0)}% of ${formatMoney(DAILY_LIMIT)} daily limit used — spend carefully.`;
  } else {
    fillEl.style.background = "#10b981";
    statusEl.textContent = `${pct.toFixed(0)}% of ${formatMoney(DAILY_LIMIT)} daily limit used.`;
  }
}

function renderList() {
  listEl.innerHTML = "";
  const filtered = expenses.filter((e) => {
    const matchesDay = e.date === todayKey;
    const matchesCategory = activeCategory === "All" || e.category === activeCategory;
    return matchesDay && matchesCategory;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<li class="empty-state">No expenses logged in this category today.</li>`;
    return;
  }

  filtered.forEach((item) => {
    const li = document.createElement("li");
    li.className = "expense-item";
    li.innerHTML = `
      <div class="expense-meta">
        <span>${item.note}</span>
        <small>${item.category}</small>
      </div>
      <div class="expense-right">
        <span class="expense-amount">−${formatMoney(item.amount)}</span>
        <button type="button" class="delete-btn" aria-label="Delete expense" data-id="${item.id}">&times;</button>
      </div>
    `;
    listEl.appendChild(li);
  });

  listEl.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      expenses = expenses.filter((e) => e.id !== id);
      saveExpenses();
      renderSummary();
      renderList();
    });
  });
}

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    filterChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeCategory = chip.dataset.category;
    renderList();
  });
});

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  errorEl.textContent = "";

  const amount = parseFloat(amountEl.value);
  const note = noteEl.value.trim();

  if (Number.isNaN(amount) || amount <= 0) {
    errorEl.textContent = "Enter a valid expense amount greater than $0.";
    return;
  }
  if (!note) {
    errorEl.textContent = "Please describe the essential item or service.";
    return;
  }

  expenses.unshift({
    id: Date.now(),
    category: categoryEl.value,
    note,
    amount: Math.round(amount * 100) / 100,
    date: todayKey,
  });

  saveExpenses();
  renderSummary();
  renderList();

  amountEl.value = "";
  noteEl.value = "";
});

renderSummary();
renderList();
