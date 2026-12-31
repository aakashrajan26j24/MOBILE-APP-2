const SUPPORT_KEY = "cashkit_support_tickets";

const formEl = document.getElementById("support-form");
const feedbackEl = document.getElementById("sup-feedback");

formEl.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("sup-name").value.trim();
  const contact = document.getElementById("sup-contact").value.trim();
  const topic = document.getElementById("sup-topic").value;
  const message = document.getElementById("sup-message").value.trim();

  if (!name || !contact || !message) return;

  const existing = JSON.parse(localStorage.getItem(SUPPORT_KEY) || "[]");
  existing.unshift({
    id: Date.now(),
    name,
    contact,
    topic,
    message,
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem(SUPPORT_KEY, JSON.stringify(existing));

  formEl.reset();
  feedbackEl.textContent = "Support message saved! We'll get back to you shortly.";
});
