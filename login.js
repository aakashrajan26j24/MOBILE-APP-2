const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberInput = document.getElementById("remember");
const togglePasswordBtn = document.getElementById("toggle-password");
const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");
const statusBanner = document.getElementById("status-banner");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\+?[0-9]{10,15}$/;

togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
  togglePasswordBtn.setAttribute(
    "aria-label",
    isHidden ? "Hide password" : "Show password"
  );
});

function showStatus(type, message) {
  statusBanner.className = `status-banner ${type}`;
  statusBanner.textContent = message;
}

function clearErrors() {
  emailError.textContent = "";
  passwordError.textContent = "";
  statusBanner.className = "status-banner";
  statusBanner.textContent = "";
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();

  const identifier = emailInput.value.trim();
  const password = passwordInput.value;
  let isValid = true;

  if (!identifier) {
    emailError.textContent = "Please enter your email or phone number.";
    isValid = false;
  } else if (!emailRegex.test(identifier) && !phoneRegex.test(identifier)) {
    emailError.textContent = "Enter a valid email address or 10–15 digit phone number.";
    isValid = false;
  }

  if (!password) {
    passwordError.textContent = "Please enter your password.";
    isValid = false;
  } else if (password.length < 6) {
    passwordError.textContent = "Password must be at least 6 characters.";
    isValid = false;
  }

  if (!isValid) {
    showStatus("error", "Please fix the errors above and try again.");
    return;
  }

  if (rememberInput.checked) {
    localStorage.setItem("cashkit_remembered_user", identifier);
  } else {
    localStorage.removeItem("cashkit_remembered_user");
  }

  showStatus("success", `Welcome back to CashKit, ${identifier}! Redirecting...`);
  setTimeout(() => {
    window.location.href = "home.html";
  }, 600);
});

const savedUser = localStorage.getItem("cashkit_remembered_user");
if (savedUser) {
  emailInput.value = savedUser;
  rememberInput.checked = true;
}
