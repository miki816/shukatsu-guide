/* ========================================
   就活ナビ for 留学生 - Main JS
   Language toggle, navigation, scroll-to-top
   ======================================== */

(function () {
  "use strict";

  // --- State ---
  let currentLang = localStorage.getItem("shukatsu-lang") || "ja";
  let translations = {};

  // --- DOM Elements ---
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("nav-links");
  const scrollTopBtn = document.getElementById("scroll-top");
  const langBtns = document.querySelectorAll(".lang-btn");

  // --- Load Translations ---
  async function loadTranslations() {
    try {
      const res = await fetch("data/translations.json");
      translations = await res.json();
      applyLanguage(currentLang);
    } catch (err) {
      console.error("Failed to load translations:", err);
    }
  }

  // --- Apply Language ---
  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("shukatsu-lang", lang);

    const t = translations[lang];
    if (!t) return;

    // Update all data-i18n elements
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (t[key]) {
        el.textContent = t[key];
      }
    });

    // Update data-i18n-title elements
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (t[key]) {
        el.title = t[key];
      }
    });

    // Update html lang attribute
    document.documentElement.lang = lang === "ja" ? "ja" : "en";

    // Update active lang button
    langBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    // Dispatch event for other scripts
    window.dispatchEvent(
      new CustomEvent("languageChanged", { detail: { lang } })
    );
  }

  // --- Hamburger Menu ---
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("open");
      navLinks.classList.toggle("open");
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        hamburger.classList.remove("open");
        navLinks.classList.remove("open");
      });
    });
  }

  // --- Language Toggle ---
  langBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.dataset.lang);
    });
  });

  // --- Scroll to Top ---
  if (scrollTopBtn) {
    window.addEventListener("scroll", () => {
      scrollTopBtn.classList.toggle("visible", window.scrollY > 300);
    });

    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // --- Expose helpers for other scripts ---
  window.ShukatsuApp = {
    getCurrentLang: () => currentLang,
    getTranslations: () => translations,
    applyLanguage,
  };

  // --- Init ---
  loadTranslations();
})();
