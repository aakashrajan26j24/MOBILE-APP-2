const REMINDERS_KEY = "cashkit_withdrawal_reminders";

const formEl = document.getElementById("reminder-form");
const amountEl = document.getElementById("rem-amount");
const repeatEl = document.getElementById("rem-repeat");
const datetimeEl = document.getElementById("rem-datetime");
const noteEl = document.getElementById("rem-note");
const errorEl = document.getElementById("rem-error");
const listEl = document.getElementById("reminder-list");
const activeCountEl = document.getElementById("active-count");

const defaultReminders = [
  {
    id: 1,
    amount: 200,
    repeat: "Weekly",
    datetime: "2027-01-03T10:00",
    note: "Weekly emergency cash buffer",
    done: false,
  },
];

let reminders = JSON.parse(localStorage.getItem(REMINDERS_KEY) || "null") || defaultReminders;

function formatMoney(value) {
  return `$${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(dt) {
  if (!dt) return "No date set";
  const parsed = new Date(dt);
  if (Number.isNaN(parsed.getTime())) return dt;
  return parsed.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function saveReminders() {
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

function renderReminders() {
  const activeCount = reminders.filter((r) => !r.done).length;
  activeCountEl.textContent = `${activeCount} Active`;
  listEl.innerHTML = "";

  if (reminders.length === 0) {
    listEl.innerHTML = `<li class="empty-state">No cash withdrawal reminders yet.</li>`;
    return;
  }

  reminders.forEach((rem) => {
    const li = document.createElement("li");
    li.className = `reminder-item ${rem.done ? "done" : ""}`;
    li.innerHTML = `
      <div class="rem-left">
        <input type="checkbox" data-id="${rem.id}" ${rem.done ? "checked" : ""} aria-label="Mark reminder complete" />
        <div class="rem-meta">
          <strong>${rem.note}</strong>
          <small>${formatDate(rem.datetime)} &middot; ${rem.repeat}</small>
        </div>
      </div>
      <div class="rem-right">
        <span class="rem-amount">${formatMoney(rem.amount)}</span>
        <button type="button" class="delete-btn" data-delete="${rem.id}" aria-label="Delete reminder">&times;</button>
      </div>
    `;
    listEl.appendChild(li);
  });

  listEl.querySelectorAll('input[type="checkbox"]').forEach((box) => {
    box.addEventListener("change", () => {
      const id = Number(box.dataset.id);
      reminders = reminders.map((r) => (r.id === id ? { ...r, done: box.checked } : r));
      saveReminders();
      renderReminders();
    });
  });

  listEl.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.delete);
      reminders = reminders.filter((r) => r.id !== id);
      saveReminders();
      renderReminders();
    });
  });
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  errorEl.textContent = "";

  const amount = parseFloat(amountEl.value);
  const datetime = datetimeEl.value;
  const note = noteEl.value.trim();

  if (Number.isNaN(amount) || amount <= 0) {
    errorEl.textContent = "Enter a valid withdrawal amount.";
    return;
  }
  if (!datetime) {
    errorEl.textContent = "Please choose a date and time.";
    return;
  }
  if (!note) {
    errorEl.textContent = "Please add a short reminder note.";
    return;
  }

  reminders.unshift({
    id: Date.now(),
    amount: Math.round(amount * 100) / 100,
    repeat: repeatEl.value,
    datetime,
    note,
    done: false,
  });

  saveReminders();
  renderReminders();
  amountEl.value = "";
  datetimeEl.value = "";
  noteEl.value = "";
});

renderReminders();
