const PIN_KEY = "cashkit_pin_hash";

const titleEl = document.getElementById("pin-title");
const subtitleEl = document.getElementById("pin-subtitle");
const errorEl = document.getElementById("pin-error");
const dots = document.querySelectorAll(".dot");

let entered = "";
let firstSetupPin = "";
let storedHash = localStorage.getItem(PIN_KEY);
let mode = storedHash ? "unlock" : "setup";

async function hashPin(pin) {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(`cashkit:${pin}`);
    const digest = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return btoa(`cashkit:${pin}`);
}

function updateUI() {
  dots.forEach((dot, idx) => {
    dot.classList.toggle("filled", idx < entered.length);
  });

  if (mode === "setup") {
    titleEl.textContent = firstSetupPin ? "Confirm Your PIN" : "Create a 4-Digit PIN";
    subtitleEl.textContent = firstSetupPin
      ? "Re-enter the PIN to confirm."
      : "Protect your emergency cash data with a PIN.";
  } else {
    titleEl.textContent = "Enter App PIN";
    subtitleEl.textContent = "Enter your 4-digit PIN to unlock CashKit.";
  }
}

async function handleComplete() {
  errorEl.textContent = "";

  if (mode === "setup") {
    if (!firstSetupPin) {
      firstSetupPin = entered;
      entered = "";
      updateUI();
      return;
    }
    if (entered !== firstSetupPin) {
      errorEl.textContent = "PINs did not match. Try again.";
      firstSetupPin = "";
      entered = "";
      updateUI();
      return;
    }
    storedHash = await hashPin(entered);
    localStorage.setItem(PIN_KEY, storedHash);
    window.location.href = "home.html";
    return;
  }

  const candidateHash = await hashPin(entered);
  if (candidateHash === storedHash) {
    window.location.href = "home.html";
  } else {
    errorEl.textContent = "Incorrect PIN. Please try again.";
    entered = "";
    updateUI();
  }
}

document.querySelectorAll(".key-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.key;
    errorEl.textContent = "";

    if (key === "clear") {
      entered = "";
    } else if (key === "back") {
      entered = entered.slice(0, -1);
    } else if (entered.length < 4) {
      entered += key;
    }

    updateUI();
    if (entered.length === 4) {
      setTimeout(handleComplete, 120);
    }
  });
});

updateUI();
