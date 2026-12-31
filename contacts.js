const CONTACTS_KEY = "cashkit_emergency_contacts";

const helplines = [
  { name: "National Emergency", role: "Police / Fire / Ambulance", phone: "112" },
  { name: "Ambulance Service", role: "Medical Emergency", phone: "108" },
  { name: "Disaster Management", role: "Relief & Rescue", phone: "1078" },
  { name: "Bank Fraud Helpline", role: "Lost Card / UPI", phone: "1930" },
];

const helplineList = document.getElementById("helpline-list");
const personalList = document.getElementById("personal-list");
const formEl = document.getElementById("contact-form");
const nameEl = document.getElementById("contact-name");
const roleEl = document.getElementById("contact-role");
const phoneEl = document.getElementById("contact-phone");
const errorEl = document.getElementById("contact-error");

let personalContacts = JSON.parse(localStorage.getItem(CONTACTS_KEY) || "null") || [
  { id: 1, name: "Mom", role: "Family", phone: "+91 9876543210" },
];

function saveContacts() {
  localStorage.setItem(CONTACTS_KEY, JSON.stringify(personalContacts));
}

function renderHelplines() {
  helplineList.innerHTML = "";
  helplines.forEach((h) => {
    const li = document.createElement("li");
    li.className = "contact-item";
    li.innerHTML = `
      <div class="contact-meta">
        <strong>${h.name}</strong>
        <small>${h.role} &middot; ${h.phone}</small>
      </div>
      <div class="contact-actions">
        <a class="call-btn helpline" href="tel:${h.phone}">Call</a>
      </div>
    `;
    helplineList.appendChild(li);
  });
}

function renderPersonal() {
  personalList.innerHTML = "";
  if (personalContacts.length === 0) {
    personalList.innerHTML = `<li class="empty-state">No trusted contacts saved yet.</li>`;
    return;
  }

  personalContacts.forEach((c) => {
    const cleanPhone = c.phone.replace(/\s+/g, "");
    const li = document.createElement("li");
    li.className = "contact-item";
    li.innerHTML = `
      <div class="contact-meta">
        <strong>${c.name}</strong>
        <small>${c.role} &middot; ${c.phone}</small>
      </div>
      <div class="contact-actions">
        <a class="call-btn" href="tel:${cleanPhone}">Call</a>
        <button type="button" class="delete-btn" data-id="${c.id}" aria-label="Delete ${c.name}">&times;</button>
      </div>
    `;
    personalList.appendChild(li);
  });

  personalList.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      personalContacts = personalContacts.filter((c) => c.id !== id);
      saveContacts();
      renderPersonal();
    });
  });
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  errorEl.textContent = "";

  const name = nameEl.value.trim();
  const role = roleEl.value.trim();
  const phone = phoneEl.value.trim();

  if (!name || !role) {
    errorEl.textContent = "Please enter both name and relation.";
    return;
  }
  if (!/^\+?[0-9\s-]{6,16}$/.test(phone)) {
    errorEl.textContent = "Please enter a valid phone number.";
    return;
  }

  personalContacts.unshift({ id: Date.now(), name, role, phone });
  saveContacts();
  renderPersonal();
  nameEl.value = "";
  roleEl.value = "";
  phoneEl.value = "";
});

renderHelplines();
renderPersonal();
