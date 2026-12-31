const HISTORY_KEY = "cashkit_upi_checks";

const sampleDb = {
  "436512345678": {
    status: "success",
    label: "Payment Successful",
    amount: "₹1,250.00",
    payee: "freshmart@upi",
    time: "Today, 11:42 AM",
  },
  "436598765432": {
    status: "pending",
    label: "Payment Pending",
    amount: "₹480.00",
    payee: "citymedical@okaxis",
    time: "Today, 12:03 PM",
  },
  "436500001111": {
    status: "failed",
    label: "Payment Failed",
    amount: "₹900.00",
    payee: "fuelstation@ybl",
    time: "Yesterday, 8:15 PM",
  },
};

const formEl = document.getElementById("upi-form");
const utrInput = document.getElementById("utr-input");
const errorEl = document.getElementById("upi-error");
const resultCard = document.getElementById("result-card");
const historyList = document.getElementById("history-list");

let history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "null") || [
  { utr: "436512345678", status: "success", amount: "₹1,250.00", time: "Today, 11:42 AM" },
];

function renderHistory() {
  historyList.innerHTML = "";
  history.slice(0, 5).forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";
    li.innerHTML = `
      <div>
        <strong>UTR ${item.utr}</strong>
        <small>${item.amount} &middot; ${item.time}</small>
      </div>
      <span class="badge ${item.status}">${item.status.toUpperCase()}</span>
    `;
    historyList.appendChild(li);
  });
}

function lookupUtr(utr) {
  if (sampleDb[utr]) return sampleDb[utr];
  const lastDigit = Number(utr.slice(-1));
  const now = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (lastDigit % 3 === 0) {
    return { status: "failed", label: "Payment Failed", amount: "₹350.00", payee: "merchant@upi", time: `Today, ${now}` };
  }
  if (lastDigit % 2 === 0) {
    return { status: "success", label: "Payment Successful", amount: "₹520.00", payee: "store@upi", time: `Today, ${now}` };
  }
  return { status: "pending", label: "Payment Pending", amount: "₹290.00", payee: "pharmacy@upi", time: `Today, ${now}` };
}

function showResult(utr, data) {
  resultCard.className = `result-card show ${data.status}`;
  resultCard.innerHTML = `
    <div class="result-title">${data.label}</div>
    <p class="result-meta">
      <strong>UTR:</strong> ${utr}<br />
      <strong>Amount:</strong> ${data.amount}<br />
      <strong>Payee:</strong> ${data.payee}<br />
      <strong>Checked:</strong> ${data.time}
    </p>
  `;
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  errorEl.textContent = "";

  const utr = utrInput.value.trim();
  if (utr.length < 8) {
    errorEl.textContent = "Please enter a valid UTR / reference ID (at least 8 characters).";
    return;
  }

  const data = lookupUtr(utr);
  showResult(utr, data);

  history.unshift({ utr, status: data.status, amount: data.amount, time: data.time });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistory();
});

document.querySelectorAll(".sample-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    utrInput.value = btn.dataset.utr;
    formEl.dispatchEvent(new Event("submit"));
  });
});

renderHistory();
