const CHECK_KEY = "cashkit_kit_checklist";

const defaultItems = [
  { id: 1, text: "Small-denomination emergency cash", checked: true },
  { id: 2, text: "Waterproof zip pouch", checked: false },
  { id: 3, text: "Backup debit / ATM card", checked: false },
  { id: 4, text: "Copies of ID & bank passbook", checked: false },
  { id: 5, text: "Written emergency contact card", checked: true },
  { id: 6, text: "Portable power bank & cable", checked: false },
  { id: 7, text: "Torch / flashlight & batteries", checked: false },
  { id: 8, text: "Basic first-aid medicines", checked: false },
];

let items = JSON.parse(localStorage.getItem(CHECK_KEY) || "null") || defaultItems;

const listEl = document.getElementById("check-list");
const pillEl = document.getElementById("ready-pill");
const pctEl = document.getElementById("ready-pct");
const fillEl = document.getElementById("ready-fill");
const formEl = document.getElementById("check-form");
const inputEl = document.getElementById("item-input");

function saveItems() {
  localStorage.setItem(CHECK_KEY, JSON.stringify(items));
}

function renderChecklist() {
  const total = items.length;
  const done = items.filter((i) => i.checked).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  pillEl.textContent = `${done} / ${total} Ready`;
  pctEl.textContent = `${pct}%`;
  fillEl.style.width = `${pct}%`;

  listEl.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = `check-item ${item.checked ? "checked" : ""}`;
    li.innerHTML = `
      <label class="check-left">
        <input type="checkbox" data-id="${item.id}" ${item.checked ? "checked" : ""} />
        <span>${item.text}</span>
      </label>
      <button type="button" class="delete-btn" data-delete="${item.id}" aria-label="Remove ${item.text}">&times;</button>
    `;
    listEl.appendChild(li);
  });

  listEl.querySelectorAll('input[type="checkbox"]').forEach((box) => {
    box.addEventListener("change", () => {
      const id = Number(box.dataset.id);
      items = items.map((i) => (i.id === id ? { ...i, checked: box.checked } : i));
      saveItems();
      renderChecklist();
    });
  });

  listEl.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.delete);
      items = items.filter((i) => i.id !== id);
      saveItems();
      renderChecklist();
    });
  });
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = inputEl.value.trim();
  if (!text) return;
  items.unshift({ id: Date.now(), text, checked: false });
  saveItems();
  renderChecklist();
  inputEl.value = "";
});

renderChecklist();
