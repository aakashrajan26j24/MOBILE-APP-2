const GOAL_KEY = "cashkit_savings_goal";

const pctEl = document.getElementById("goal-pct");
const amountsEl = document.getElementById("goal-amounts");
const fillEl = document.getElementById("goal-fill");
const etaEl = document.getElementById("goal-eta");
const feedbackEl = document.getElementById("goal-feedback");

const contribForm = document.getElementById("contrib-form");
const contribInput = document.getElementById("contrib-amount");
const settingsForm = document.getElementById("settings-form");
const targetInput = document.getElementById("target-input");
const monthlyInput = document.getElementById("monthly-input");

let goal = JSON.parse(localStorage.getItem(GOAL_KEY) || "null") || {
  saved: 1250,
  target: 3000,
  monthly: 250,
};

function formatMoney(val) {
  return `$${val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function saveGoal() {
  localStorage.setItem(GOAL_KEY, JSON.stringify(goal));
}

function renderGoal() {
  const pct = Math.min(100, (goal.saved / goal.target) * 100);
  const remaining = Math.max(0, goal.target - goal.saved);

  pctEl.textContent = `${pct.toFixed(1)}%`;
  amountsEl.textContent = `${formatMoney(goal.saved)} saved of ${formatMoney(goal.target)}`;
  fillEl.style.width = `${pct}%`;

  targetInput.value = goal.target;
  monthlyInput.value = goal.monthly;

  if (remaining <= 0) {
    etaEl.textContent = "Congratulations! You reached your emergency fund goal.";
  } else {
    const months = Math.ceil(remaining / Math.max(1, goal.monthly));
    etaEl.textContent = `At ${formatMoney(goal.monthly)}/month, about ${months} month${months === 1 ? "" : "s"} to go.`;
  }
}

contribForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const amt = parseFloat(contribInput.value);
  if (Number.isNaN(amt) || amt <= 0) return;

  goal.saved = Math.round((goal.saved + amt) * 100) / 100;
  saveGoal();
  renderGoal();
  contribInput.value = "";
  feedbackEl.textContent = `Added ${formatMoney(amt)} toward your emergency fund goal!`;
});

settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const target = parseFloat(targetInput.value);
  const monthly = parseFloat(monthlyInput.value);
  if (Number.isNaN(target) || target < 50 || Number.isNaN(monthly) || monthly < 10) return;

  goal.target = target;
  goal.monthly = monthly;
  saveGoal();
  renderGoal();
  feedbackEl.textContent = "Goal settings updated.";
});

renderGoal();
