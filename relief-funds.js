const funds = [
  {
    name: "State Disaster Relief Fund (SDRF)",
    category: "Disaster",
    org: "National / State Disaster Authority",
    benefit: "Immediate cash relief, temporary shelter & emergency supplies.",
    docs: "ID proof, bank passbook, local damage verification",
    helpline: "1078",
  },
  {
    name: "PM National Relief Fund (PMNRF)",
    category: "Medical",
    org: "Prime Minister's Office",
    benefit: "Financial support for major emergency medical treatments.",
    docs: "Hospital estimate, income certificate, ID proof",
    helpline: "1800-11-1552",
  },
  {
    name: "Emergency Ration & Food Support",
    category: "Food",
    org: "Public Distribution System",
    benefit: "Free or subsidized dry rations during declared emergencies.",
    docs: "Ration card or valid government ID",
    helpline: "1967",
  },
  {
    name: "Home Repair & Shelter Grant",
    category: "Housing",
    org: "Ministry of Rural / Urban Housing",
    benefit: "Partial grant for rebuilding homes damaged by floods or storms.",
    docs: "Property proof, photos of damage, bank details",
    helpline: "1800-11-6163",
  },
];

const listEl = document.getElementById("fund-list");
const searchEl = document.getElementById("fund-search");
const chips = document.querySelectorAll(".filter-chip");
let activeCat = "All";

function renderFunds() {
  const query = searchEl.value.trim().toLowerCase();
  const filtered = funds.filter((f) => {
    const matchesCat = activeCat === "All" || f.category === activeCat;
    const matchesQuery =
      f.name.toLowerCase().includes(query) ||
      f.benefit.toLowerCase().includes(query) ||
      f.org.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  listEl.innerHTML = "";
  if (filtered.length === 0) {
    listEl.innerHTML = `<li class="empty-state">No matching relief funds found.</li>`;
    return;
  }

  filtered.forEach((f) => {
    const li = document.createElement("li");
    li.className = "fund-card";
    li.innerHTML = `
      <div class="fund-top">
        <h2>${f.name}</h2>
        <span class="fund-cat">${f.category}</span>
      </div>
      <p class="fund-org">${f.org}</p>
      <p class="fund-detail"><strong>Support:</strong> ${f.benefit}</p>
      <p class="fund-detail"><strong>Documents:</strong> ${f.docs}</p>
      <div class="fund-footer">
        <span>Helpline: ${f.helpline}</span>
        <a href="tel:${f.helpline}" style="color: #10b981; text-decoration: none; font-weight: 700;">Call &rarr;</a>
      </div>
    `;
    listEl.appendChild(li);
  });
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeCat = chip.dataset.cat;
    renderFunds();
  });
});

searchEl.addEventListener("input", renderFunds);
renderFunds();
