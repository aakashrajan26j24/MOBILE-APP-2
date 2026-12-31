const RECORDS_KEY = "cashkit_offline_payments";

const networkPill = document.getElementById("network-pill");
const formEl = document.getElementById("offline-form");
const payeeEl = document.getElementById("payee-input");
const amountEl = document.getElementById("amount-input");
const methodEl = document.getElementById("method-input");
const noteEl = document.getElementById("note-input");
const errorEl = document.getElementById("offline-error");
const feedbackEl = document.getElementById("offline-feedback");
const recordsHeading = document.getElementById("records-heading");
const syncBtn = document.getElementById("sync-btn");
const listEl = document.getElementById("record-list");

const defaultRecords = [
  {
    id: 1,
    payee: "Neighborhood Pharmacy",
    amount: 32.0,
    method: "Cash",
    note: "Painkillers & bandages",
    timestamp: "Dec 30, 6:40 PM",
    synced: false,
  },
];

let records = JSON.parse(localStorage.getItem(RECORDS_KEY) || "null") || defaultRecords;

function formatMoney(value) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function saveRecords() {
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

function updateNetworkStatus() {
  const isOnline = navigator.onLine;
  networkPill.textContent = isOnline ? "Online" : "Offline";
  networkPill.className = `status-pill ${isOnline ? "online" : "offline"}`;
}

function renderRecords() {
  listEl.innerHTML = "";
  const pendingCount = records.filter((r) => !r.synced).length;
  recordsHeading.textContent = `Saved Records (${pendingCount} pending)`;
  syncBtn.disabled = pendingCount === 0;

  if (records.length === 0) {
    listEl.innerHTML = `<li class="empty-state">No offline payments recorded yet.</li>`;
    return;
  }

  records.forEach((rec) => {
    const li = document.createElement("li");
    li.className = "record-item";
    const statusClass = rec.synced ? "synced" : "pending";
    const statusLabel = rec.synced ? "Synced" : "Pending";

    li.innerHTML = `
      <div class="record-meta">
        <span>${rec.payee}</span>
        <small>${rec.method} &middot; ${rec.timestamp}${rec.note ? ` — ${rec.note}` : ""}</small>
      </div>
      <div class="record-right">
        <span class="record-amount">${formatMoney(rec.amount)}</span>
        <span class="sync-badge ${statusClass}">${statusLabel}</span>
      </div>
    `;
    listEl.appendChild(li);
  });
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  errorEl.textContent = "";
  feedbackEl.textContent = "";

  const payee = payeeEl.value.trim();
  const amount = parseFloat(amountEl.value);
  const note = noteEl.value.trim();

  if (!payee) {
    errorEl.textContent = "Please enter who you paid.";
    return;
  }
  if (Number.isNaN(amount) || amount <= 0) {
    errorEl.textContent = "Enter a valid payment amount greater than $0.";
    return;
  }

  const now = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  records.unshift({
    id: Date.now(),
    payee,
    amount: Math.round(amount * 100) / 100,
    method: methodEl.value,
    note,
    timestamp: `Today, ${now}`,
    synced: false,
  });

  saveRecords();
  renderRecords();
  feedbackEl.textContent = "Offline payment saved locally.";
  payeeEl.value = "";
  amountEl.value = "";
  noteEl.value = "";
});

syncBtn.addEventListener("click", () => {
  if (!navigator.onLine) {
    errorEl.textContent = "You are offline. Records will stay saved until connection returns.";
    return;
  }
  records = records.map((rec) => ({ ...rec, synced: true }));
  saveRecords();
  renderRecords();
  errorEl.textContent = "";
  feedbackEl.textContent = "All pending offline payment records synced!";
});

window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);

updateNetworkStatus();
renderRecords();
