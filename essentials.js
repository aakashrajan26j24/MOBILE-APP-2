const STORAGE_KEY = "cashkit_essential_lists";

const formEl = document.getElementById("essential-form");
const categoryEl = document.getElementById("essential-category");
const amountEl = document.getElementById("essential-amount");
const nameEl = document.getElementById("essential-name");
const errorEl = document.getElementById("essential-error");
const overallTotalEl = document.getElementById("overall-total");

const listContainers = {
  Food: document.getElementById("food-list"),
  Medicine: document.getElementById("medicine-list"),
  Travel: document.getElementById("travel-list"),
};

const totalContainers = {
  Food: document.getElementById("food-total"),
  Medicine: document.getElementById("medicine-total"),
  Travel: document.getElementById("travel-total"),
};

const defaultItems = [
  { id: 1, category: "Food", name: "Drinking water & dry rations", amount: 28.0 },
  { id: 2, category: "Food", name: "Bread & canned soup", amount: 14.5 },
  { id: 3, category: "Medicine", name: "Pain relievers & ORS packets", amount: 16.0 },
  { id: 4, category: "Medicine", name: "Antiseptic & bandages", amount: 11.75 },
  { id: 5, category: "Travel", name: "Emergency shuttle fare", amount: 22.0 },
  { id: 6, category: "Travel", name: "Fuel top-up", amount: 35.0 },
];

let items = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || defaultItems;

function formatMoney(value) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function renderLists() {
  let grandTotal = 0;

  ["Food", "Medicine", "Travel"].forEach((cat) => {
    const container = listContainers[cat];
    const catItems = items.filter((i) => i.category === cat);
    const catTotal = catItems.reduce((sum, i) => sum + i.amount, 0);
    grandTotal += catTotal;

    totalContainers[cat].textContent = formatMoney(catTotal);
    container.innerHTML = "";

    if (catItems.length === 0) {
      container.innerHTML = `<li class="empty-state">No ${cat.toLowerCase()} expenses added yet.</li>`;
      return;
    }

    catItems.forEach((item) => {
      const li = document.createElement("li");
      li.className = "item-row";
      li.innerHTML = `
        <span>${item.name}</span>
        <div class="item-right">
          <span class="item-amount">${formatMoney(item.amount)}</span>
          <button type="button" class="delete-btn" data-id="${item.id}" aria-label="Remove ${item.name}">&times;</button>
        </div>
      `;
      container.appendChild(li);
    });
  });

  overallTotalEl.textContent = `Total: ${formatMoney(grandTotal)}`;

  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      items = items.filter((i) => i.id !== id);
      saveItems();
      renderLists();
    });
  });
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  errorEl.textContent = "";

  const name = nameEl.value.trim();
  const amount = parseFloat(amountEl.value);

  if (!name) {
    errorEl.textContent = "Please enter an item name.";
    return;
  }
  if (Number.isNaN(amount) || amount <= 0) {
    errorEl.textContent = "Enter a valid amount greater than $0.";
    return;
  }

  items.unshift({
    id: Date.now(),
    category: categoryEl.value,
    name,
    amount: Math.round(amount * 100) / 100,
  });

  saveItems();
  renderLists();
  nameEl.value = "";
  amountEl.value = "";
});

renderLists();
