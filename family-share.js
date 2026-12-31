const MEMBERS_KEY = "cashkit_family_members";
const SHARED_KEY = "cashkit_family_expenses";

const memberForm = document.getElementById("member-form");
const memberInput = document.getElementById("member-name");
const memberChips = document.getElementById("member-chips");
const paidBySelect = document.getElementById("paid-by");
const expenseForm = document.getElementById("shared-expense-form");
const amountInput = document.getElementById("shared-amount");
const noteInput = document.getElementById("shared-note");
const errorEl = document.getElementById("share-error");
const summaryList = document.getElementById("summary-list");
const sharedList = document.getElementById("shared-list");

let members = JSON.parse(localStorage.getItem(MEMBERS_KEY) || "null") || ["You", "Mom", "Dad"];
let sharedExpenses = JSON.parse(localStorage.getItem(SHARED_KEY) || "null") || [
  { id: 1, paidBy: "You", note: "Drinking water & food packs", amount: 60 },
  { id: 2, paidBy: "Dad", note: "Emergency fuel", amount: 45 },
];

function formatMoney(value) {
  return `$${Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function saveData() {
  localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
  localStorage.setItem(SHARED_KEY, JSON.stringify(sharedExpenses));
}

function renderMembers() {
  memberChips.innerHTML = "";
  paidBySelect.innerHTML = "";

  members.forEach((name) => {
    const chip = document.createElement("span");
    chip.className = "member-chip";
    chip.textContent = name;
    memberChips.appendChild(chip);

    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    paidBySelect.appendChild(opt);
  });
}

function renderSummary() {
  const total = sharedExpenses.reduce((sum, e) => sum + e.amount, 0);
  const fairShare = members.length > 0 ? total / members.length : 0;

  summaryList.innerHTML = "";
  members.forEach((name) => {
    const paid = sharedExpenses
      .filter((e) => e.paidBy === name)
      .reduce((sum, e) => sum + e.amount, 0);
    const net = paid - fairShare;

    let cls = "bal-even";
    let label = "Settled";
    if (net > 0.01) {
      cls = "bal-plus";
      label = `Gets back ${formatMoney(net)}`;
    } else if (net < -0.01) {
      cls = "bal-minus";
      label = `Owes ${formatMoney(net)}`;
    }

    const li = document.createElement("li");
    li.className = "row-item";
    li.innerHTML = `
      <div>
        <span>${name}</span>
        <small>Paid ${formatMoney(paid)} &middot; Share ${formatMoney(fairShare)}</small>
      </div>
      <span class="${cls}">${label}</span>
    `;
    summaryList.appendChild(li);
  });
}

function renderExpenses() {
  sharedList.innerHTML = "";
  sharedExpenses.forEach((exp) => {
    const li = document.createElement("li");
    li.className = "row-item";
    li.innerHTML = `
      <div>
        <span>${exp.note}</span>
        <small>Paid by ${exp.paidBy}</small>
      </div>
      <strong>${formatMoney(exp.amount)}</strong>
    `;
    sharedList.appendChild(li);
  });
}

memberForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = memberInput.value.trim();
  if (!name || members.includes(name)) return;
  members.push(name);
  saveData();
  renderMembers();
  renderSummary();
  memberInput.value = "";
});

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  errorEl.textContent = "";

  const amount = parseFloat(amountInput.value);
  const note = noteInput.value.trim();

  if (Number.isNaN(amount) || amount <= 0) {
    errorEl.textContent = "Enter a valid amount greater than $0.";
    return;
  }
  if (!note) {
    errorEl.textContent = "Please add a description for the shared expense.";
    return;
  }

  sharedExpenses.unshift({
    id: Date.now(),
    paidBy: paidBySelect.value,
    note,
    amount: Math.round(amount * 100) / 100,
  });

  saveData();
  renderSummary();
  renderExpenses();
  amountInput.value = "";
  noteInput.value = "";
});

renderMembers();
renderSummary();
renderExpenses();
