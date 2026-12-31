const LANG_KEY = "cashkit_language";

const translations = {
  en: {
    signOut: "Sign Out",
    welcomeBack: "Welcome back",
    subtitle: "Your emergency cash reserve is ready whenever you need it.",
    balanceLabel: "Emergency Cash Balance",
    add100: "+ Add $100",
    withdraw50: "− Withdraw $50",
    saveCashHeading: "Save Emergency Cash",
    saveCashBtn: "Save Cash",
    snapshotHeading: "Reserve Snapshot",
    monthlyLimit: "Monthly Safe Limit",
    statusLabel: "Status",
    activityHeading: "Recent Emergency Activity",
  },
  ta: {
    signOut: "வெளியேறு",
    welcomeBack: "மீண்டும் வருக",
    subtitle: "உங்கள் அவசர பண இருப்பு எப்போதும் தயாராக உள்ளது.",
    balanceLabel: "அவசர பண இருப்பு",
    add100: "+ $100 சேர்",
    withdraw50: "− $50 எடு",
    saveCashHeading: "அவசர பணத்தை சேமி",
    saveCashBtn: "பணம் சேமி",
    snapshotHeading: "இருப்பு சுருக்கம்",
    monthlyLimit: "மாதாந்திர பாதுகாப்பு வரம்பு",
    statusLabel: "நிலை",
    activityHeading: "சமீபத்திய அவசர நடவடிக்கைகள்",
  },
};

function applyLanguage(lang) {
  const dict = translations[lang] || translations.en;
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  localStorage.setItem(LANG_KEY, lang);
}

document.addEventListener("DOMContentLoaded", () => {
  const savedLang = localStorage.getItem(LANG_KEY) || "en";
  applyLanguage(savedLang);

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.dataset.lang);
    });
  });
});
