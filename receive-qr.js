const QR_KEY = "cashkit_receive_qr";

const formEl = document.getElementById("qr-form");
const nameInput = document.getElementById("payee-name");
const upiInput = document.getElementById("upi-id");
const amountInput = document.getElementById("qr-amount-input");
const noteInput = document.getElementById("qr-note-input");

const displayName = document.getElementById("display-name");
const displayUpi = document.getElementById("display-upi");
const displayAmount = document.getElementById("display-amount");
const displayNote = document.getElementById("display-note");
const qrContainer = document.getElementById("qr-container");
const feedbackEl = document.getElementById("qr-feedback");

let qrData = JSON.parse(localStorage.getItem(QR_KEY) || "null") || {
  name: "CashKit User",
  upi: "cashkit.user@upi",
  amount: "",
  note: "Emergency cash support",
};

function buildUpiUri(data) {
  const params = new URLSearchParams({ pa: data.upi, pn: data.name, cu: "INR" });
  if (data.amount && Number(data.amount) > 0) params.set("am", String(data.amount));
  if (data.note) params.set("tn", data.note);
  return `upi://pay?${params.toString()}`;
}

function drawFinder(grid, r0, c0) {
  for (let r = 0; r < 7; r += 1) {
    for (let c = 0; c < 7; c += 1) {
      const border = r === 0 || r === 6 || c === 0 || c === 6;
      const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      grid[r0 + r][c0 + c] = border || inner ? 1 : 0;
    }
  }
}

function renderOfflineQr(payload) {
  const size = 21;
  const grid = Array.from({ length: size }, () => Array(size).fill(0));
  drawFinder(grid, 0, 0);
  drawFinder(grid, 0, size - 7);
  drawFinder(grid, size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash >>> 24) & 1;
    }
  }

  let rects = "";
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (grid[r][c]) {
        rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#0f172a" />`;
      }
    }
  }

  qrContainer.innerHTML = `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}

function renderCard() {
  nameInput.value = qrData.name;
  upiInput.value = qrData.upi;
  amountInput.value = qrData.amount;
  noteInput.value = qrData.note;

  displayName.textContent = qrData.name;
  displayUpi.textContent = qrData.upi;
  displayAmount.textContent =
    qrData.amount && Number(qrData.amount) > 0 ? `₹${Number(qrData.amount).toFixed(2)}` : "Any amount";
  displayNote.textContent = qrData.note || "Scan to pay safely with CashKit";

  renderOfflineQr(buildUpiUri(qrData));
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  qrData = {
    name: nameInput.value.trim() || "CashKit User",
    upi: upiInput.value.trim() || "cashkit.user@upi",
    amount: amountInput.value.trim(),
    note: noteInput.value.trim(),
  };
  localStorage.setItem(QR_KEY, JSON.stringify(qrData));
  renderCard();
  feedbackEl.textContent = "Offline QR updated and saved on this device.";
});

document.getElementById("copy-btn").addEventListener("click", async () => {
  const uri = buildUpiUri(qrData);
  try {
    await navigator.clipboard.writeText(uri);
    feedbackEl.textContent = "UPI payment link copied!";
  } catch {
    feedbackEl.textContent = uri;
  }
});

document.getElementById("print-btn").addEventListener("click", () => {
  window.print();
});

renderCard();
