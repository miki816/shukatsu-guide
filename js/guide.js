/* ========================================
   就活ナビ - Guide Page JS
   Load guide data & accordion behavior
   ======================================== */

(function () {
  "use strict";

  const guideGrid = document.getElementById("guide-grid");
  let guideDataJa = [];
  let guideDataEn = [];

  // --- Load Guide Data ---
  async function loadGuideData() {
    try {
      const [resJa, resEn] = await Promise.all([
        fetch("data/guide-ja.json"),
        fetch("data/guide-en.json"),
      ]);
      guideDataJa = await resJa.json();
      guideDataEn = await resEn.json();
      renderGuide();
    } catch (err) {
      console.error("Failed to load guide data:", err);
    }
  }

  // --- Get current guide data based on language ---
  function getCurrentData() {
    const lang = window.ShukatsuApp
      ? window.ShukatsuApp.getCurrentLang()
      : "ja";
    return lang === "en" ? guideDataEn : guideDataJa;
  }

  // --- Render Guide Cards ---
  function renderGuide() {
    const data = getCurrentData();
    if (!guideGrid || data.length === 0) return;

    guideGrid.innerHTML = data
      .map(
        (item) => `
      <div class="guide-card" data-id="${item.id}">
        <div class="guide-card-header" role="button" tabindex="0" aria-expanded="false">
          <span class="guide-card-icon">${item.icon}</span>
          <div class="guide-card-text">
            <h3>${item.title}</h3>
            <p>${item.summary}</p>
          </div>
          <span class="guide-card-arrow">▼</span>
        </div>
        <div class="guide-card-content">
          <div class="guide-card-content-inner">
            ${item.content
              .map(
                (section) => `
              <div class="guide-detail">
                <h4>${section.heading}</h4>
                <p>${section.text}</p>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </div>
    `
      )
      .join("");

    attachAccordionListeners();
  }

  // --- Accordion Logic ---
  function attachAccordionListeners() {
    const headers = guideGrid.querySelectorAll(".guide-card-header");

    headers.forEach((header) => {
      header.addEventListener("click", () => toggleCard(header));
      header.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleCard(header);
        }
      });
    });
  }

  function toggleCard(header) {
    const card = header.parentElement;
    const content = card.querySelector(".guide-card-content");
    const isOpen = card.classList.contains("open");

    if (isOpen) {
      content.style.maxHeight = null;
      card.classList.remove("open");
      header.setAttribute("aria-expanded", "false");
    } else {
      content.style.maxHeight = content.scrollHeight + "px";
      card.classList.add("open");
      header.setAttribute("aria-expanded", "true");
    }
  }

  // --- Listen for language change ---
  window.addEventListener("languageChanged", () => {
    renderGuide();
  });

  // --- Init ---
  loadGuideData();
})();
