const countPill = document.getElementById("count-pill");
const exportBtn = document.getElementById("export-btn");
const importFile = document.getElementById("import-file");
const clearBtn = document.getElementById("clear-btn");
const statusEl = document.getElementById("backup-status");

function getCashKitData() {
  const data = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key && key.startsWith("cashkit_")) {
      data[key] = localStorage.getItem(key);
    }
  }
  return data;
}

function updateCount() {
  const count = Object.keys(getCashKitData()).length;
  countPill.textContent = `${count} Keys`;
}

exportBtn.addEventListener("click", () => {
  const payload = {
    app: "CashKit",
    exportedAt: new Date().toISOString(),
    data: getCashKitData(),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `cashkit-backup-${dateStamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
  statusEl.textContent = "Backup downloaded successfully!";
});

importFile.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const data = parsed.data || parsed;
      let restored = 0;

      Object.entries(data).forEach(([key, value]) => {
        if (key.startsWith("cashkit_") && typeof value === "string") {
          localStorage.setItem(key, value);
          restored += 1;
        }
      });

      updateCount();
      statusEl.textContent = `Restored ${restored} CashKit data entries.`;
    } catch {
      statusEl.textContent = "Invalid backup file. Please choose a valid JSON backup.";
    }
  };
  reader.readAsText(file);
  importFile.value = "";
});

clearBtn.addEventListener("click", () => {
  const keys = Object.keys(getCashKitData());
  if (keys.length === 0) {
    statusEl.textContent = "No CashKit data to clear.";
    return;
  }
  keys.forEach((key) => localStorage.removeItem(key));
  updateCount();
  statusEl.textContent = "All local CashKit data has been cleared.";
});

updateCount();
