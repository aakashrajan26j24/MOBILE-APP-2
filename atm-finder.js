const places = [
  {
    name: "City National ATM",
    type: "ATM",
    address: "120 Main St, Central Plaza",
    distance: "0.4 km",
    hours: "24/7",
    status: "available",
    statusText: "Cash Available",
  },
  {
    name: "First Trust Bank Branch",
    type: "Bank",
    address: "45 Oak Avenue, Downtown",
    distance: "0.9 km",
    hours: "9:00 AM – 4:00 PM",
    status: "available",
    statusText: "Open Now",
  },
  {
    name: "GreenMart Cash-Out Desk",
    type: "Cash-Out",
    address: "88 Market Road",
    distance: "1.2 km",
    hours: "7:00 AM – 10:00 PM",
    status: "low",
    statusText: "Low Cash",
  },
  {
    name: "Metro Bank 24h ATM",
    type: "ATM",
    address: "210 Station Square",
    distance: "1.6 km",
    hours: "24/7",
    status: "offline",
    statusText: "Out of Service",
  },
  {
    name: "People's Cooperative Bank",
    type: "Bank",
    address: "14 Harbor Street",
    distance: "2.1 km",
    hours: "9:30 AM – 3:30 PM",
    status: "available",
    statusText: "Open Now",
  },
];

const listEl = document.getElementById("place-list");
const searchEl = document.getElementById("search-input");
const filterChips = document.querySelectorAll(".filter-chip");
const locateBtn = document.getElementById("locate-btn");
const locStatus = document.getElementById("loc-status");

let activeType = "All";

function renderPlaces() {
  const query = searchEl.value.trim().toLowerCase();
  const filtered = places.filter((p) => {
    const matchesType = activeType === "All" || p.type === activeType;
    const matchesQuery =
      p.name.toLowerCase().includes(query) || p.address.toLowerCase().includes(query);
    return matchesType && matchesQuery;
  });

  listEl.innerHTML = "";
  if (filtered.length === 0) {
    listEl.innerHTML = `<li class="empty-state">No matching ATMs or banks found.</li>`;
    return;
  }

  filtered.forEach((p) => {
    const mapsQuery = encodeURIComponent(`${p.name} ${p.address}`);
    const li = document.createElement("li");
    li.className = "place-card";
    li.innerHTML = `
      <div class="place-top">
        <span class="place-name">${p.name}</span>
        <span class="place-type">${p.type}</span>
      </div>
      <p class="place-address">${p.address} &middot; ${p.distance} &middot; ${p.hours}</p>
      <div class="place-bottom">
        <span class="status-badge ${p.status}">${p.statusText}</span>
        <a class="dir-link" href="https://www.google.com/maps/search/?api=1&query=${mapsQuery}" target="_blank" rel="noopener noreferrer">
          Directions &rarr;
        </a>
      </div>
    `;
    listEl.appendChild(li);
  });
}

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    filterChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeType = chip.dataset.type;
    renderPlaces();
  });
});

searchEl.addEventListener("input", renderPlaces);

locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    locStatus.textContent = "Geolocation is not supported on this device.";
    return;
  }
  locStatus.textContent = "Checking your location...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      locStatus.innerHTML = `Location found (${latitude.toFixed(3)}, ${longitude.toFixed(3)}). <a class="dir-link" href="https://www.google.com/maps/search/ATM+and+bank/@${latitude},${longitude},15z" target="_blank" rel="noopener noreferrer">Open Live Map</a>`;
    },
    () => {
      locStatus.textContent = "Could not access location. Showing offline directory.";
    }
  );
});

renderPlaces();
