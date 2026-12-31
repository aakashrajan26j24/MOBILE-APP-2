const essentials = JSON.parse(localStorage.getItem("cashkit_essential_lists") || "null") || [
  { category: "Food", amount: 42.5 },
  { category: "Medicine", amount: 27.75 },
  { category: "Travel", amount: 57.0 },
];

const colorMap = {
  Food: "#f59e0b",
  Medicine: "#38bdf8",
  Travel: "#a78bfa",
  Other: "#f472b6",
};

function formatMoney(value) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function buildCategoryTotals() {
  const totals = { Food: 0, Medicine: 0, Travel: 0, Other: 0 };
  essentials.forEach((item) => {
    const key = totals[item.category] !== undefined ? item.category : "Other";
    totals[key] += Number(item.amount) || 0;
  });
  return totals;
}

function renderReport() {
  const totals = buildCategoryTotals();
  const entries = Object.entries(totals).filter(([, val]) => val > 0);
  const grandTotal = entries.reduce((sum, [, val]) => sum + val, 0);

  let topCategory = "None";
  let topVal = 0;
  entries.forEach(([cat, val]) => {
    if (val > topVal) {
      topVal = val;
      topCategory = cat;
    }
  });

  document.getElementById("kpi-total").textContent = formatMoney(grandTotal);
  document.getElementById("kpi-top").textContent = topCategory;
  document.getElementById("kpi-avg").textContent = formatMoney(grandTotal / 7);

  const catChart = document.getElementById("category-chart");
  catChart.innerHTML = "";
  entries.forEach(([cat, val]) => {
    const pct = grandTotal > 0 ? (val / grandTotal) * 100 : 0;
    const row = document.createElement("div");
    row.className = "bar-row";
    row.innerHTML = `
      <div class="bar-label">
        <span>${cat}</span>
        <strong>${formatMoney(val)} (${pct.toFixed(0)}%)</strong>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width: ${pct}%; background: ${colorMap[cat]};"></div>
      </div>
    `;
    catChart.appendChild(row);
  });

  const weekly = [
    { day: "Mon", val: 32 },
    { day: "Tue", val: 18 },
    { day: "Wed", val: 45 },
    { day: "Thu", val: 28 },
    { day: "Fri", val: 52 },
    { day: "Sat", val: 22 },
    { day: "Sun", val: Math.max(15, Math.round(grandTotal / 4)) },
  ];
  const maxWeek = Math.max(...weekly.map((d) => d.val), 1);

  const weeklyChart = document.getElementById("weekly-chart");
  weeklyChart.innerHTML = "";
  weekly.forEach((d) => {
    const hPct = Math.round((d.val / maxWeek) * 100);
    const col = document.createElement("div");
    col.className = "col-item";
    col.innerHTML = `
      <span class="col-val">$${d.val}</span>
      <div class="col-bar" style="height: ${hPct}%;"></div>
      <span class="col-label">${d.day}</span>
    `;
    weeklyChart.appendChild(col);
  });
}

renderReport();
