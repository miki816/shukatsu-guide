/* ========================================
   就活ナビ - Companies Page JS
   Load company data, filtering, rendering
   ======================================== */

(function () {
  "use strict";

  const companyGrid = document.getElementById("company-grid");
  const noResults = document.getElementById("no-results");
  const filterIndustry = document.getElementById("filter-industry");
  const filterLanguage = document.getElementById("filter-language");

  let companiesData = [];

  // --- Industry label map ---
  const industryLabels = {
    ja: {
      it: "IT・テクノロジー",
      manufacturing: "メーカー・製造業",
      trading: "商社",
      consulting: "コンサルティング",
      finance: "金融",
      service: "サービス",
    },
    en: {
      it: "IT & Technology",
      manufacturing: "Manufacturing",
      trading: "Trading",
      consulting: "Consulting",
      finance: "Finance",
      service: "Service",
    },
  };

  // --- Japanese level label map ---
  const langLevelLabels = {
    ja: { n1: "N1必須", n2: "N2以上", n3: "N3以上", english: "英語OK" },
    en: {
      n1: "N1 Required",
      n2: "N2 or above",
      n3: "N3 or above",
      english: "English OK",
    },
  };

  // --- Load Data ---
  async function loadCompanies() {
    try {
      const res = await fetch("data/companies.json");
      companiesData = await res.json();
      renderCompanies();
    } catch (err) {
      console.error("Failed to load companies data:", err);
    }
  }

  // --- Get current language ---
  function getLang() {
    return window.ShukatsuApp ? window.ShukatsuApp.getCurrentLang() : "ja";
  }

  // --- Get translations ---
  function getT() {
    if (!window.ShukatsuApp) return {};
    const translations = window.ShukatsuApp.getTranslations();
    return translations[getLang()] || {};
  }

  // --- Filter companies ---
  function getFilteredCompanies() {
    const industry = filterIndustry ? filterIndustry.value : "all";
    const language = filterLanguage ? filterLanguage.value : "all";

    return companiesData.filter((company) => {
      const matchIndustry =
        industry === "all" || company.industry === industry;
      const matchLanguage =
        language === "all" || company.japanese_level === language;
      return matchIndustry && matchLanguage;
    });
  }

  // --- Render Companies ---
  function renderCompanies() {
    const filtered = getFilteredCompanies();
    const lang = getLang();
    const t = getT();

    if (!companyGrid) return;

    if (filtered.length === 0) {
      companyGrid.innerHTML = "";
      if (noResults) noResults.classList.add("visible");
      return;
    }

    if (noResults) noResults.classList.remove("visible");

    companyGrid.innerHTML = filtered
      .map((company) => {
        const name = company.name[lang] || company.name.ja;
        const desc = company.description[lang] || company.description.ja;
        const industryLabel =
          (industryLabels[lang] || industryLabels.ja)[company.industry] ||
          company.industry;
        const langLabel =
          (langLevelLabels[lang] || langLevelLabels.ja)[
            company.japanese_level
          ] || company.japanese_level;
        const hiringText = company.has_international_hiring
          ? t.hiring_yes || "あり"
          : t.hiring_no || "情報なし";
        const langReqLabel = t.company_language_req || "求める日本語レベル";
        const hiringLabel = t.company_hiring_record || "外国人採用実績";
        const visitLabel = t.company_visit_site || "企業サイトへ";

        return `
        <div class="company-card">
          <div class="company-card-header">
            <h3>${name}</h3>
            <span class="company-badge badge-industry">${industryLabel}</span>
          </div>
          <p class="company-card-desc">${desc}</p>
          <div class="company-card-meta">
            <div class="meta-item">
              <span class="meta-label">${langReqLabel}:</span>
              <span class="badge-lang badge-lang-${company.japanese_level}">${langLabel}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">${hiringLabel}:</span>
              <span class="badge-hiring">${company.has_international_hiring ? "✓ " : ""}${hiringText}</span>
            </div>
          </div>
          <a href="${company.url}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">${visitLabel} →</a>
        </div>
      `;
      })
      .join("");
  }

  // --- Event Listeners ---
  if (filterIndustry) {
    filterIndustry.addEventListener("change", renderCompanies);
  }
  if (filterLanguage) {
    filterLanguage.addEventListener("change", renderCompanies);
  }

  // --- Listen for language change ---
  window.addEventListener("languageChanged", () => {
    renderCompanies();
  });

  // --- Init ---
  loadCompanies();
})();
