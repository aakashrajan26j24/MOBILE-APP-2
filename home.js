const GOAL_AMOUNT = 2000;
const STORAGE_KEY = "cashkit_emergency_balance";
const TX_STORAGE_KEY = "cashkit_emergency_transactions";
const ALERT_THRESHOLD_KEY = "cashkit_low_cash_threshold";

let lowCashThreshold = Number(localStorage.getItem(ALERT_THRESHOLD_KEY));
if (Number.isNaN(lowCashThreshold) || localStorage.getItem(ALERT_THRESHOLD_KEY) === null) {
  lowCashThreshold = 500;
}
let alertDismissed = false;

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

  checkLowCashAlert();
}

function checkLowCashAlert() {
  const banner = document.getElementById("low-cash-banner");
  const msg = document.getElementById("low-cash-message");
  if (!banner || !msg) return;

  if (!alertDismissed && balance < lowCashThreshold) {
    msg.textContent = `Balance (${formatMoney(balance)}) is below your ${formatMoney(lowCashThreshold)} threshold. Consider topping up soon.`;
    banner.classList.add("show");
  } else {
    banner.classList.remove("show");
  }
}

const dismissAlertBtn = document.getElementById("dismiss-alert-btn");
if (dismissAlertBtn) {
  dismissAlertBtn.addEventListener("click", () => {
    alertDismissed = true;
    const banner = document.getElementById("low-cash-banner");
    if (banner) banner.classList.remove("show");
  });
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

const saveCashForm = document.getElementById("save-cash-form");
const saveAmountInput = document.getElementById("save-amount");
const saveNoteInput = document.getElementById("save-note");
const saveErrorEl = document.getElementById("save-error");
const presetChips = document.querySelectorAll(".chip");

presetChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    presetChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    saveAmountInput.value = chip.dataset.amount;
    saveErrorEl.textContent = "";
  });
});

saveCashForm.addEventListener("submit", (event) => {
  event.preventDefault();
  saveErrorEl.textContent = "";

  const amount = parseFloat(saveAmountInput.value);
  if (Number.isNaN(amount) || amount <= 0) {
    saveErrorEl.textContent = "Please enter a valid amount greater than $0.";
    return;
  }

  const rounded = Math.round(amount * 100) / 100;
  const note = saveNoteInput.value.trim() || "Saved emergency cash";

  balance = Math.round((balance + rounded) * 100) / 100;
  recordTransaction(note, rounded);
  renderBalance();
  renderTransactions();

  feedbackEl.textContent = `Saved ${formatMoney(rounded)} to your emergency cash balance.`;
  saveAmountInput.value = "";
  saveNoteInput.value = "";
  presetChips.forEach((c) => c.classList.remove("active"));
});

renderBalance();
renderTransactions();
