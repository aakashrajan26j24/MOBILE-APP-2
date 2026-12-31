const ALERTS_KEY = "cashkit_disaster_alerts_read";

const alerts = [
  {
    id: 1,
    severity: "critical",
    title: "Flash Flood Warning",
    area: "Low-lying coastal zones",
    time: "10 min ago",
    body: "Heavy rainfall expected for the next 6 hours. Keep emergency cash, medicines, and dry documents in a waterproof pouch.",
  },
  {
    id: 2,
    severity: "warning",
    title: "ATM & Network Disruption",
    area: "Downtown & Central Plaza",
    time: "45 min ago",
    body: "Temporary power cuts may affect ATMs and UPI terminals. Use offline payment records and keep small-denomination cash ready.",
  },
  {
    id: 3,
    severity: "advisory",
    title: "Community Shelter Open",
    area: "Govt High School Hall, Sector 4",
    time: "2 hrs ago",
    body: "Emergency shelter, drinking water, and basic first aid are now available 24/7.",
  },
];

let readIds = JSON.parse(localStorage.getItem(ALERTS_KEY) || "[]");
let activeSev = "All";

const listEl = document.getElementById("alert-list");
const chips = document.querySelectorAll(".filter-chip");
const markAllBtn = document.getElementById("mark-all-btn");

function saveRead() {
  localStorage.setItem(ALERTS_KEY, JSON.stringify(readIds));
}

function renderAlerts() {
  const filtered = alerts.filter((a) => activeSev === "All" || a.severity === activeSev);
  listEl.innerHTML = "";

  filtered.forEach((a) => {
    const isRead = readIds.includes(a.id);
    const li = document.createElement("li");
    li.className = `alert-card ${a.severity} ${isRead ? "read" : ""}`;
    li.innerHTML = `
      <div class="alert-top">
        <span class="sev-badge ${a.severity}">${a.severity}</span>
        <span class="alert-time">${a.time}</span>
      </div>
      <h2>${a.title}</h2>
      <p class="alert-body">${a.body}</p>
      <div class="alert-footer">
        <span>Area: ${a.area}</span>
        <button type="button" class="read-toggle" data-id="${a.id}">
          ${isRead ? "Mark Unread" : "Mark Read"}
        </button>
      </div>
    `;
    listEl.appendChild(li);
  });

  listEl.querySelectorAll(".read-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      if (readIds.includes(id)) {
        readIds = readIds.filter((r) => r !== id);
      } else {
        readIds.push(id);
      }
      saveRead();
      renderAlerts();
    });
  });
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeSev = chip.dataset.sev;
    renderAlerts();
  });
});

markAllBtn.addEventListener("click", () => {
  readIds = alerts.map((a) => a.id);
  saveRead();
  renderAlerts();
});

renderAlerts();
