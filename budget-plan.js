const PLAN_KEY = "cashkit_7day_budget_plan";

const formEl = document.getElementById("budget-form");
const totalInput = document.getElementById("total-budget-input");
const dailyEl = document.getElementById("daily-allowance");
const completedEl = document.getElementById("completed-count");
const listEl = document.getElementById("day-list");

const dayFocus = [
  "Drinking water, dry food & first aid",
  "Essential groceries & phone charging",
  "Medicine refills & local transport",
  "Food rations & hygiene supplies",
  "Fuel / power backup & shelter costs",
  "Fresh supplies & family check-in",
  "Buffer reserve & recovery essentials",
];

let state = JSON.parse(localStorage.getItem(PLAN_KEY) || "null") || {
  totalBudget: 700,
  completedDays: [false, false, false, false, false, false, false],
};

function formatMoney(value) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function saveState() {
  localStorage.setItem(PLAN_KEY, JSON.stringify(state));
}

function renderPlan() {
  const daily = state.totalBudget / 7;
  const doneCount = state.completedDays.filter(Boolean).length;

  totalInput.value = state.totalBudget;
  dailyEl.textContent = formatMoney(daily);
  completedEl.textContent = `${doneCount} / 7`;
  listEl.innerHTML = "";

  dayFocus.forEach((focus, index) => {
    const isDone = state.completedDays[index];
    const li = document.createElement("li");
    li.className = `day-card ${isDone ? "done" : ""}`;
    li.innerHTML = `
      <div class="day-left">
        <input type="checkbox" data-day="${index}" ${isDone ? "checked" : ""} aria-label="Mark Day ${index + 1} complete" />
        <div class="day-info">
          <strong>Day ${index + 1}</strong>
          <small>${focus}</small>
        </div>
      </div>
      <span class="day-amount">${formatMoney(daily)}</span>
    `;
    listEl.appendChild(li);
  });

  listEl.querySelectorAll('input[type="checkbox"]').forEach((box) => {
    box.addEventListener("change", () => {
      const idx = Number(box.dataset.day);
      state.completedDays[idx] = box.checked;
      saveState();
      renderPlan();
    });
  });
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = parseFloat(totalInput.value);
  if (Number.isNaN(value) || value < 7) return;
  state.totalBudget = Math.round(value * 100) / 100;
  saveState();
  renderPlan();
});

renderPlan();
