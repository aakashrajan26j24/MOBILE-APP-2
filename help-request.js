const AID_KEY = "cashkit_aid_submissions";

const tabHelp = document.getElementById("tab-help");
const tabDonate = document.getElementById("tab-donate");
const helpForm = document.getElementById("help-form");
const donateForm = document.getElementById("donate-form");
const feedbackEl = document.getElementById("aid-feedback");
const entryList = document.getElementById("entry-list");

let entries = JSON.parse(localStorage.getItem(AID_KEY) || "null") || [
  {
    id: 1,
    kind: "donation",
    title: "Food Packs — 10 kits",
    author: "Arjun K.",
    meta: "Available for community shelter drop-off",
  },
];

function saveEntries() {
  localStorage.setItem(AID_KEY, JSON.stringify(entries));
}

function renderEntries() {
  entryList.innerHTML = "";
  entries.slice(0, 8).forEach((e) => {
    const li = document.createElement("li");
    li.className = "entry-item";
    const badgeLabel = e.kind === "help" ? "HELP REQUEST" : "DONATION";
    li.innerHTML = `
      <div class="entry-top">
        <strong>${e.title}</strong>
        <span class="entry-badge ${e.kind}">${badgeLabel}</span>
      </div>
      <small>${e.author} &middot; ${e.meta}</small>
    `;
    entryList.appendChild(li);
  });
}

tabHelp.addEventListener("click", () => {
  tabHelp.classList.add("active");
  tabDonate.classList.remove("active");
  tabHelp.setAttribute("aria-selected", "true");
  tabDonate.setAttribute("aria-selected", "false");
  helpForm.classList.remove("hidden");
  donateForm.classList.add("hidden");
  feedbackEl.textContent = "";
});

tabDonate.addEventListener("click", () => {
  tabDonate.classList.add("active");
  tabHelp.classList.remove("active");
  tabDonate.setAttribute("aria-selected", "true");
  tabHelp.setAttribute("aria-selected", "false");
  donateForm.classList.remove("hidden");
  helpForm.classList.add("hidden");
  feedbackEl.textContent = "";
});

helpForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("help-name").value.trim();
  const type = document.getElementById("help-type").value;
  const urgency = document.getElementById("help-urgency").value;
  const details = document.getElementById("help-details").value.trim();
  if (!name || !details) return;

  entries.unshift({
    id: Date.now(),
    kind: "help",
    title: `${type} (${urgency})`,
    author: name,
    meta: details,
  });
  saveEntries();
  renderEntries();
  helpForm.reset();
  feedbackEl.textContent = "Help request saved. Stay safe!";
});

donateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("donate-name").value.trim();
  const type = document.getElementById("donate-type").value;
  const amount = document.getElementById("donate-amount").value.trim();
  const note = document.getElementById("donate-note").value.trim() || "Ready to donate";
  if (!name || !amount) return;

  entries.unshift({
    id: Date.now(),
    kind: "donation",
    title: `${type} — ${amount}`,
    author: name,
    meta: note,
  });
  saveEntries();
  renderEntries();
  donateForm.reset();
  feedbackEl.textContent = "Thank you! Your donation pledge has been recorded.";
});

renderEntries();
