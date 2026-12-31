const GOAL_AMOUNT = 2000;
const STORAGE_KEY = "cashkit_emergency_balance";
const TX_STORAGE_KEY = "cashkit_emergency_transactions";

const balanceEl = document.getElementById("balance-amount");
const toggleBtn = document.getElementById("toggle-balance");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("goal-progress-text");
const reserveStatus = document.getElementById("reserve-status");
const feedbackEl = document.getElementById("action-feedback");
const txListEl = document.getElementById("tx-list");
const welcomeTitle = document.getElementById("welcome-title");

const defaultTransactions = [
  { label: "Auto-save deposit", date: "Today, 9:15 AM", amount: 150 },
  { label: "Medical co-pay", date: "Dec 28, 2026", amount: -75 },
  { label: "Emergency top-up", date: "Dec 20, 2026", amount: 300 },
];

let balance = Number(localStorage.getItem(STORAGE_KEY));
if (Number.isNaN(balance) || localStorage.getItem(STORAGE_KEY) === null) {
  balance = 1250;
}

let transactions = JSON.parse(localStorage.getItem(TX_STORAGE_KEY) || "null") || defaultTransactions;
let isHidden = false;

const savedUser = localStorage.getItem("cashkit_remembered_user");
if (savedUser) {
  welcomeTitle.textContent = `Hi, ${savedUser.split("@")[0]}`;
}

function formatMoney(amount) {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function renderTransactions() {
  txListEl.innerHTML = "";
  transactions.slice(0, 5).forEach((tx) => {
    const li = document.createElement("li");
    li.className = "tx-item";

    const isPositive = tx.amount >= 0;
    const sign = isPositive ? "+" : "−";

    li.innerHTML = `
      <div class="tx-meta">
        <span>${tx.label}</span>
        <small>${tx.date}</small>
      </div>
      <span class="tx-amount ${isPositive ? "plus" : "minus"}">
        ${sign}${formatMoney(Math.abs(tx.amount))}
      </span>
    `;
    txListEl.appendChild(li);
  });
}

function renderBalance() {
  balanceEl.textContent = isHidden ? "••••••" : formatMoney(balance);
  toggleBtn.textContent = isHidden ? "Show" : "Hide";

  const pct = Math.min(100, (balance / GOAL_AMOUNT) * 100);
  progressFill.style.width = `${pct}%`;
  progressText.textContent = `${pct.toFixed(1)}% of target reached`;

  if (balance >= GOAL_AMOUNT) {
    reserveStatus.textContent = "Goal Met";
  } else if (balance >= 1000) {
    reserveStatus.textContent = "On Track";
  } else {
    reserveStatus.textContent = "Needs Top-up";
  }
}

function recordTransaction(label, amount) {
  const now = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  transactions.unshift({ label, date: `Today, ${now}`, amount });
  localStorage.setItem(TX_STORAGE_KEY, JSON.stringify(transactions));
  localStorage.setItem(STORAGE_KEY, String(balance));
}

toggleBtn.addEventListener("click", () => {
  isHidden = !isHidden;
  renderBalance();
});

document.getElementById("add-cash-btn").addEventListener("click", () => {
  balance += 100;
  recordTransaction("Quick emergency top-up", 100);
  renderBalance();
  renderTransactions();
  feedbackEl.textContent = "Added $100.00 to your emergency cash balance.";
});

document.getElementById("withdraw-cash-btn").addEventListener("click", () => {
  if (balance < 50) {
    feedbackEl.textContent = "Insufficient emergency cash balance for withdrawal.";
    return;
  }
  balance -= 50;
  recordTransaction("Emergency withdrawal", -50);
  renderBalance();
  renderTransactions();
  feedbackEl.textContent = "Withdrew $50.00 from your emergency cash balance.";
});

document.getElementById("logout-btn").addEventListener("click", () => {
  window.location.href = "index.html";
});

renderBalance();
renderTransactions();
