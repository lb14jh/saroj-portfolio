(function () {
  const VALID_VIEWS = ["home", "about", "experience", "gallery", "skills", "tools", "contact"];
  const ROLES = [
    "Soil Health & Agronomy",
    "Integrated Pest Management",
    "Field Research & Surveys",
    "Agribusiness & Share Markets",
  ];

  const GALLERY_ITEMS = [
    {
      title: "Effect of NPK and Farm Manure on Marigold",
      src: "field3.jpg",
      alt: "Hand holding a marigold seedling with soil rootball over experimental research plots in Nepal",
      summary: "Field research evaluating the growth response of marigold to balanced NPK fertilizer and farmyard manure treatments.",
    },
    {
      title: "Varietal Trial on Cowpea",
      src: "field2.jpg",
      alt: "Agriculture students standing together in a prepared cowpea trial field with hills in the background",
      summary: "Collaborative varietal trial comparing cowpea performance in prepared field beds with fellow agriculture students in Kaski.",
    },
    {
      title: "Survey and Documentation of Indigenous Crop Varieties",
      src: "field1.jpg",
      alt: "Students interacting with a local farmer while documenting indigenous crop varieties in Madi, Kaski",
      summary: "Household and community survey documenting local indigenous crop varieties and seed practices in Madi, Kaski.",
    },
  ];

  const AREA_TO_M2 = {
    ha: 10000,
    m2: 1,
    ropani: 508.737047,
    aana: 508.737047 / 16,
    bigha: 6772.63,
    kattha: 6772.63 / 20,
    dhur: 6772.63 / 400,
    acre: 4046.8564224,
  };

  const AREA_SHORT = {
    ha: "ha",
    m2: "m²",
    ropani: "Ropani",
    aana: "Aana",
    bigha: "Bigha",
    kattha: "Kattha",
    dhur: "Dhur",
    acre: "Acre",
  };

  const N_SOURCES = {
    urea: { label: "Urea", nPct: 46 },
    as: { label: "Ammonium Sulfate", nPct: 21 },
    can: { label: "CAN", nPct: 26 },
    custom: { label: "Custom", nPct: 46 },
  };

  const P_SOURCES = {
    dap: { label: "DAP", pPct: 46, nPct: 18 },
    ssp: { label: "SSP", pPct: 16, nPct: 0 },
    tsp: { label: "TSP", pPct: 46, nPct: 0 },
    custom: { label: "Custom", pPct: 46, nPct: 0 },
  };

  const K_SOURCES = {
    mop: { label: "MOP", kPct: 60 },
    sop: { label: "SOP", kPct: 50 },
    custom: { label: "Custom", kPct: 60 },
  };

  function fmt(val, digits = 2) {
    if (!Number.isFinite(val)) return "0";
    return val.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: digits });
  }

  function fmtWeight(qtyKg) {
    if (!Number.isFinite(qtyKg) || qtyKg <= 0) return "0 kg";
    if (qtyKg < 1) return `${fmt(qtyKg * 1000, 1)} g`;
    return `${fmt(qtyKg, 2)} kg`;
  }

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  // Privacy-preserving dynamic contact builder
  function openHiddenContact(type) {
    const a = document.createElement("a");
    if (type === "email") {
      a.href = `mailto:${["sarojgaire", "2004"].join("")}@${["gmail", "com"].join(".")}`;
      showToast("Opening email app...");
    } else if (type === "phone") {
      a.href = `tel:${["+977", "97021", "06744"].join("")}`;
      showToast("Opening dialer...");
    } else {
      const urls = {
        linkedin: ["https://www.linkedin.com/in/", "saroj-gaire-08b3b53b7"].join(""),
        instagram: ["https://www.instagram.com/", "sarojgaire2004/"].join(""),
        facebook: ["https://www.facebook.com/", "sarojgaire2004"].join(""),
      };
      a.href = urls[type];
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  document.addEventListener("click", (e) => {
    const contactBtn = e.target.closest("[data-contact]");
    if (contactBtn) {
      openHiddenContact(contactBtn.dataset.contact);
    }
  });

  // Routing + gliding nav underline
  const siteHeader = document.getElementById("siteHeader");
  const mainNav = document.getElementById("mainNav");
  const navIndicator = document.getElementById("navIndicator");
  const routeGlide = document.getElementById("routeGlide");
  const mobileNav = document.getElementById("mobileNav");
  const menuToggle = document.getElementById("menuToggle");
  let activeView = "home";

  function updateNavIndicator() {
    const activeLink = mainNav.querySelector(`a[data-route="${activeView}"]`);
    if (!activeLink) return;
    const navRect = mainNav.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translate3d(${linkRect.left - navRect.left}px, 0, 0)`;
    navIndicator.style.opacity = "1";
  }

  function navigateTo(view, updateHash = true) {
    if (!VALID_VIEWS.includes(view)) view = "home";
    activeView = view;

    document.querySelectorAll(".page-view").forEach((section) => {
      const match = section.dataset.view === view;
      section.hidden = !match;
      section.classList.toggle("active", match);
    });

    document.querySelectorAll('[data-route]').forEach((el) => {
      if (el.tagName === "A" && (el.closest(".main-nav") || el.closest(".mobile-nav"))) {
        el.classList.toggle("active", el.dataset.route === view);
        if (el.dataset.route === view) el.setAttribute("aria-current", "page");
        else el.removeAttribute("aria-current");
      }
    });

    routeGlide.classList.remove("running");
    void routeGlide.offsetWidth;
    routeGlide.classList.add("running");

    mobileNav.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "Menu";

    window.scrollTo({ top: 0, behavior: "auto" });
    if (updateHash && window.location.hash !== `#${view}`) {
      window.history.pushState(null, "", `#${view}`);
    }
    window.requestAnimationFrame(updateNavIndicator);
  }

  document.addEventListener("click", (e) => {
    const routeEl = e.target.closest("[data-route]");
    if (routeEl) {
      e.preventDefault();
      navigateTo(routeEl.dataset.route);
    }
  });

  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.replace("#", "").toLowerCase();
    navigateTo(VALID_VIEWS.includes(hash) ? hash : "home", false);
  });

  window.addEventListener("resize", updateNavIndicator);
  window.addEventListener("scroll", () => {
    siteHeader.classList.toggle("scrolled", window.scrollY > 8);
  }, { passive: true });

  menuToggle.addEventListener("click", () => {
    const opening = mobileNav.hidden;
    mobileNav.hidden = !opening;
    menuToggle.setAttribute("aria-expanded", String(opening));
    menuToggle.textContent = opening ? "Close" : "Menu";
  });

  document.getElementById("toTopBtn").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Hero role rotator
  const roleRotator = document.getElementById("roleRotator");
  let roleIdx = 0;
  window.setInterval(() => {
    roleIdx = (roleIdx + 1) % ROLES.length;
    roleRotator.textContent = ROLES[roleIdx];
    roleRotator.classList.remove("role-in");
    void roleRotator.offsetWidth;
    roleRotator.classList.add("role-in");
  }, 3000);

  // Pointer spotlight cards (GPU CSS custom properties)
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".spotlight-card");
    if (!card) return;
    window.requestAnimationFrame(() => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
      card.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
    });
  }, { passive: true });

  // Gallery filter + lightbox
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      document.querySelectorAll(".gallery-card").forEach((card) => {
        card.hidden = filter !== "ALL" && card.dataset.category !== filter;
      });
    });
  });

  const lightboxModal = document.getElementById("lightboxModal");
  let lightboxIdx = 0;

  function renderLightbox(idx) {
    lightboxIdx = (idx + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    const item = GALLERY_ITEMS[lightboxIdx];
    document.getElementById("lightboxImg").src = item.src;
    document.getElementById("lightboxImg").alt = item.alt;
    document.getElementById("lightboxCounter").textContent = `0${lightboxIdx + 1} / 0${GALLERY_ITEMS.length}`;
    document.getElementById("lightboxTitle").textContent = item.title;
    document.getElementById("lightboxSummary").textContent = item.summary;
    lightboxModal.hidden = false;
  }

  document.querySelectorAll(".gallery-card").forEach((card) => {
    card.addEventListener("click", () => renderLightbox(Number(card.dataset.index)));
  });
  document.getElementById("lightboxClose").addEventListener("click", () => (lightboxModal.hidden = true));
  document.getElementById("lightboxPrev").addEventListener("click", () => renderLightbox(lightboxIdx - 1));
  document.getElementById("lightboxNext").addEventListener("click", () => renderLightbox(lightboxIdx + 1));
  lightboxModal.addEventListener("click", (e) => {
    if (e.target === lightboxModal) lightboxModal.hidden = true;
  });

  // Agriculture Toolkit tabs
  document.querySelectorAll(".tool-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tool;
      document.querySelectorAll(".tool-tab").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      document.querySelectorAll(".tool-panel").forEach((p) => {
        p.hidden = p.id !== `tool-${target}`;
      });
    });
  });

  // 1. NPK Calculator
  const elN = document.getElementById("npkN");
  const elP = document.getElementById("npkP");
  const elK = document.getElementById("npkK");
  const elArea = document.getElementById("npkArea");
  const elAreaUnit = document.getElementById("npkAreaUnit");
  const elNSrc = document.getElementById("npkNSource");
  const elNPct = document.getElementById("npkNPct");
  const elPSrc = document.getElementById("npkPSource");
  const elPPct = document.getElementById("npkPPct");
  const elPNPct = document.getElementById("npkPNPct");
  const elKSrc = document.getElementById("npkKSource");
  const elKPct = document.getElementById("npkKPct");
  const elBasalN = document.getElementById("npkBasalN");
  const elTopSplits = document.getElementById("npkTopSplits");

  function calcNpk() {
    const nHa = Math.max(0, Number(elN.value) || 0);
    const pHa = Math.max(0, Number(elP.value) || 0);
    const kHa = Math.max(0, Number(elK.value) || 0);
    const areaVal = Math.max(0, Number(elArea.value) || 0);
    const unit = elAreaUnit.value;
    const areaM2 = areaVal * AREA_TO_M2[unit];
    const areaHa = areaM2 / 10000;

    const nPct = Math.min(100, Math.max(0, Number(elNPct.value) || 0));
    const pPct = Math.min(100, Math.max(0, Number(elPPct.value) || 0));
    const pNPct = Math.min(100, Math.max(0, Number(elPNPct.value) || 0));
    const kPct = Math.min(100, Math.max(0, Number(elKPct.value) || 0));

    const pQty = pPct > 0 ? (pHa * areaHa) / (pPct / 100) : 0;
    const nFromP = pQty * (pNPct / 100);
    const nNeeded = nHa * areaHa;
    const remainingN = Math.max(0, nNeeded - nFromP);
    const nQty = nPct > 0 ? remainingN / (nPct / 100) : 0;
    const kQty = kPct > 0 ? (kHa * areaHa) / (kPct / 100) : 0;

    const basalNSharePct = Math.min(100, Math.max(0, Number(elBasalN.value) || 0));
    const remNSharePct = Math.max(0, 100 - basalNSharePct);
    const splits = Math.max(1, Math.min(4, Math.round(Number(elTopSplits.value) || 1)));
    const eachTopSharePct = remNSharePct / splits;

    const nBasalTarget = nNeeded * (basalNSharePct / 100);
    const nBasalQty = nPct > 0 ? Math.max(0, nBasalTarget - nFromP) / (nPct / 100) : 0;
    const nTopNeeded = Math.max(0, nNeeded - Math.max(nBasalTarget, nFromP));
    const nTopQty = nPct > 0 ? nTopNeeded / (nPct / 100) : 0;

    const nLabel = (N_SOURCES[elNSrc.value] || N_SOURCES.custom).label;
    const pLabel = (P_SOURCES[elPSrc.value] || P_SOURCES.custom).label;
    const kLabel = (K_SOURCES[elKSrc.value] || K_SOURCES.custom).label;

    document.getElementById("npkAreaConverted").textContent =
      unit === "m2"
        ? `${fmt(areaVal, 3)} m² = ${fmt(areaHa, 5)} ha`
        : `${fmt(areaVal, 3)} ${AREA_SHORT[unit]} = ${fmt(areaHa, 5)} ha (${fmt(areaM2, 2)} m²)`;

    document.getElementById("npkTopSplitsLabel").textContent =
      `Remaining ${fmt(remNSharePct, 1)}% N split into`;

    document.getElementById("npkSummaryHeading").textContent =
      unit === "ha"
        ? `Total fertilizer needed (${fmt(areaHa, 5)} ha · ${fmt(areaM2, 0)} m²)`
        : `Total fertilizer needed (${fmt(areaVal, 3)} ${AREA_SHORT[unit]} = ${fmt(areaHa, 5)} ha)`;

    document.getElementById("npkTotals").innerHTML = [
      { name: nLabel, sub: `${fmt(nPct, 1)}% N`, qty: nQty },
      { name: pLabel, sub: `${fmt(pNPct, 1)}-${fmt(pPct, 1)}-0`, qty: pQty },
      { name: kLabel, sub: `${fmt(kPct, 1)}% K₂O`, qty: kQty },
    ].map((item) => {
      const useG = item.qty > 0 && item.qty < 1;
      const val = useG ? fmt(item.qty * 1000, 1) : fmt(item.qty, 2);
      const u = useG ? "g" : "kg";
      return `<div><dt>${item.name}<span>${item.sub}</span></dt><dd>${val} <span>${u}</span></dd></div>`;
    }).join("");

    document.getElementById("npkBasalMeta").textContent =
      `At planting (${fmt(basalNSharePct, 0)}% N + full P & K)`;
    document.getElementById("npkBasalValues").innerHTML = `
      <div><dt>${nLabel}</dt><dd>${fmtWeight(nBasalQty)}</dd></div>
      <div><dt>${pLabel}</dt><dd>${fmtWeight(pQty)}</dd></div>
      <div><dt>${kLabel}</dt><dd>${fmtWeight(kQty)}</dd></div>
    `;

    document.getElementById("npkTopMeta").textContent =
      remNSharePct <= 0 || nTopQty <= 0
        ? "None required"
        : splits > 1
          ? `Remaining ${fmt(remNSharePct, 1)}% in ${splits} splits`
          : `Remaining ${fmt(remNSharePct, 1)}% N`;

    document.getElementById("npkTopSourceLabel").textContent = `Total ${nLabel} (${fmt(nPct, 1)}% N)`;
    document.getElementById("npkTopTotal").textContent = fmtWeight(nTopQty);

    const topEach = document.getElementById("npkTopEach");
    const splitList = document.getElementById("npkSplitList");
    if (splits > 1 && nTopQty > 0) {
      topEach.hidden = false;
      topEach.innerHTML = `${fmtWeight(nTopQty / splits)} <span>each</span>`;
      splitList.hidden = false;
      splitList.innerHTML = Array.from({ length: splits }, (_, idx) => {
        const ord = idx === 0 ? "1st" : idx === 1 ? "2nd" : idx === 2 ? "3rd" : `${idx + 1}th`;
        return `<div class="split-item"><span>${ord} (${fmt(eachTopSharePct, 1)}%)</span><strong>${fmtWeight(nTopQty / splits)}</strong></div>`;
      }).join("");
    } else {
      topEach.hidden = true;
      splitList.hidden = true;
    }

    const noteEl = document.getElementById("npkNote");
    if (nFromP > 0) {
      let extra = "";
      if (nFromP > nNeeded && nNeeded >= 0) {
        extra = `<span class="warn">Note: Basal ${pLabel} alone covers your full N dose, so extra ${nLabel} is 0.</span>`;
      } else if (nFromP > nBasalTarget) {
        extra = `<span class="warn">Note: Basal ${pLabel} already covers the basal N target; remaining N shifts to top dressing.</span>`;
      }
      noteEl.innerHTML = `Automatically credits <strong>${fmtWeight(nFromP)} N</strong> from basal ${pLabel}, subtracting it from basal ${nLabel} first.${extra}`;
    } else {
      noteEl.textContent = `No nitrogen credit from ${pLabel} (${fmt(pNPct, 1)}% N); basal and top dressing doses split ${nLabel} directly.`;
    }

    document.querySelectorAll(".basal-preset").forEach((b) => {
      b.classList.toggle("active", b.dataset.basal === elBasalN.value);
    });
  }

  elNSrc.addEventListener("change", () => {
    if (elNSrc.value !== "custom") elNPct.value = N_SOURCES[elNSrc.value].nPct;
    calcNpk();
  });
  elPSrc.addEventListener("change", () => {
    if (elPSrc.value !== "custom") {
      elPPct.value = P_SOURCES[elPSrc.value].pPct;
      elPNPct.value = P_SOURCES[elPSrc.value].nPct;
    }
    calcNpk();
  });
  elKSrc.addEventListener("change", () => {
    if (elKSrc.value !== "custom") elKPct.value = K_SOURCES[elKSrc.value].kPct;
    calcNpk();
  });
  elNPct.addEventListener("input", () => { elNSrc.value = "custom"; calcNpk(); });
  elPPct.addEventListener("input", () => { elPSrc.value = "custom"; calcNpk(); });
  elPNPct.addEventListener("input", () => { elPSrc.value = "custom"; calcNpk(); });
  elKPct.addEventListener("input", () => { elKSrc.value = "custom"; calcNpk(); });

  [elN, elP, elK, elArea, elAreaUnit, elBasalN, elTopSplits].forEach((el) => {
    el.addEventListener("input", calcNpk);
    el.addEventListener("change", calcNpk);
  });

  document.querySelectorAll(".crop-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      elN.value = btn.dataset.n;
      elP.value = btn.dataset.p;
      elK.value = btn.dataset.k;
      calcNpk();
    });
  });

  document.querySelectorAll(".basal-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      elBasalN.value = btn.dataset.basal;
      calcNpk();
    });
  });

  // 2. Land Converter
  const landVal = document.getElementById("landValue");
  const landUnit = document.getElementById("landUnit");
  function calcLand() {
    const m2 = Math.max(0, Number(landVal.value) || 0) * AREA_TO_M2[landUnit.value];
    const ropani = m2 / AREA_TO_M2.ropani;
    const bigha = m2 / AREA_TO_M2.bigha;
    document.getElementById("landResults").innerHTML = [
      { l: "Ropani", v: fmt(ropani, 3) },
      { l: "Aana", v: fmt(ropani * 16, 2) },
      { l: "Bigha", v: fmt(bigha, 4) },
      { l: "Kattha", v: fmt(bigha * 20, 2) },
      { l: "Square Meters", v: fmt(m2, 1) },
      { l: "Hectares", v: fmt(m2 / 10000, 5) },
    ].map((r) => `<div><dt>${r.l}</dt><dd>${r.v}</dd></div>`).join("");
  }
  landVal.addEventListener("input", calcLand);
  landUnit.addEventListener("change", calcLand);

  // 3. Profit Estimator
  const pYield = document.getElementById("profitYield");
  const pPrice = document.getElementById("profitPrice");
  const pCost = document.getElementById("profitCost");
  function calcProfit() {
    const y = Math.max(0, Number(pYield.value) || 0);
    const p = Math.max(0, Number(pPrice.value) || 0);
    const c = Math.max(0, Number(pCost.value) || 0);
    const rev = y * p;
    const net = rev - c;
    document.getElementById("profitRevenue").textContent = `NPR ${fmt(rev, 0)}`;
    document.getElementById("profitNetLabel").textContent = net >= 0 ? "Net Profit" : "Net Loss";
    document.getElementById("profitNet").textContent = `NPR ${fmt(net, 0)}`;
    document.getElementById("profitRoi").textContent = `${fmt(c > 0 ? (net / c) * 100 : 0, 1)}%`;
    document.getElementById("profitBreakEven").textContent = `NPR ${fmt(y > 0 ? c / y : 0, 2)}/kg`;
  }
  [pYield, pPrice, pCost].forEach((el) => el.addEventListener("input", calcProfit));

  // Contact form + vCard + copy link
  const cMsg = document.getElementById("cMessage");
  const charCount = document.getElementById("charCount");
  cMsg.addEventListener("input", () => {
    charCount.textContent = `${cMsg.value.length} / 1000`;
  });

  document.getElementById("contactForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const status = document.getElementById("formStatus");
    const btn = document.getElementById("sendMsgBtn");
    btn.disabled = true;
    status.textContent = "Sending...";
    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        form.reset();
        charCount.textContent = "0 / 1000";
        status.textContent = "Message sent! Thank you for reaching out.";
      } else {
        status.textContent = "Could not send right now. Please try the Email button.";
      }
    } catch {
      status.textContent = "Network error. Please try again.";
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("saveVcardBtn").addEventListener("click", () => {
    const email = `${["sarojgaire", "2004"].join("")}@${["gmail", "com"].join(".")}`;
    const phone = ["+977", "97021", "06744"].join("");
    const vcf = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Gaire;Saroj;;;",
      "FN:Saroj Gaire",
      "ORG:Agriculture and Forestry University",
      "TITLE:BSc Agriculture Student",
      `TEL;TYPE=CELL:${phone}`,
      `EMAIL:${email}`,
      "ADR;TYPE=HOME:;;Butwal;;;Nepal",
      "END:VCARD",
    ].join("\n");
    const blob = new Blob([vcf], { type: "text/vcard" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Saroj-Gaire.vcf";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Contact card saved");
  });

  document.getElementById("copySiteBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
      showToast("Site link copied");
    } catch {
      showToast("Could not copy link");
    }
  });

  // CV Preview Modal
  const cvModal = document.getElementById("cvModal");
  document.getElementById("openCvBtn").addEventListener("click", () => (cvModal.hidden = false));
  document.getElementById("cvClose").addEventListener("click", () => (cvModal.hidden = true));
  document.getElementById("printCvBtn").addEventListener("click", () => window.print());
  cvModal.addEventListener("click", (e) => { if (e.target === cvModal) cvModal.hidden = true; });

  // Command Palette (Ctrl+K)
  const paletteModal = document.getElementById("paletteModal");
  const paletteInput = document.getElementById("paletteInput");
  const paletteList = document.getElementById("paletteList");
  const PALETTE_ACTIONS = [
    { label: "Go to Home", hint: "Overview & highlights", run: () => navigateTo("home") },
    { label: "Go to About", hint: "Background at AFU", run: () => navigateTo("about") },
    { label: "Go to Experience", hint: "Census, IPM & BSc", run: () => navigateTo("experience") },
    { label: "Go to Portfolio", hint: "Fieldwork & research photos", run: () => navigateTo("gallery") },
    { label: "Go to Skills", hint: "Capabilities & focus areas", run: () => navigateTo("skills") },
    { label: "Go to Tools (NPK Calculator)", hint: "NPK, land units & profit tool", run: () => navigateTo("tools") },
    { label: "Go to Contact", hint: "Direct buttons & message form", run: () => navigateTo("contact") },
    { label: "Preview CV", hint: "Formatted summary & print", run: () => (cvModal.hidden = false) },
    { label: "Send Email Directly", hint: "Hidden one-tap mail link", run: () => openHiddenContact("email") },
    { label: "Call Directly", hint: "Hidden one-tap phone link", run: () => openHiddenContact("phone") },
  ];

  function renderPalette(query) {
    const q = query.trim().toLowerCase();
    const list = q
      ? PALETTE_ACTIONS.filter((a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q))
      : PALETTE_ACTIONS;
    paletteList.innerHTML = list.map((a, i) => `
      <li>
        <button type="button" data-pidx="${i}">
          <div><strong>${a.label}</strong><small>${a.hint}</small></div>
          <span>→</span>
        </button>
      </li>
    `).join("") || `<li style="padding:24px;text-align:center;font-size:0.84rem;color:#5a6b66">No matching command.</li>`;
    paletteList.querySelectorAll("button").forEach((btn, i) => {
      btn.addEventListener("click", () => {
        list[i].run();
        paletteModal.hidden = true;
      });
    });
  }

  function openPalette() {
    paletteInput.value = "";
    renderPalette("");
    paletteModal.hidden = false;
    window.setTimeout(() => paletteInput.focus(), 20);
  }

  document.getElementById("openPaletteBtn").addEventListener("click", openPalette);
  document.getElementById("paletteClose").addEventListener("click", () => (paletteModal.hidden = true));
  paletteInput.addEventListener("input", () => renderPalette(paletteInput.value));
  paletteModal.addEventListener("click", (e) => { if (e.target === paletteModal) paletteModal.hidden = true; });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      paletteModal.hidden ? openPalette() : (paletteModal.hidden = true);
    }
    if (e.key === "Escape") {
      paletteModal.hidden = true;
      lightboxModal.hidden = true;
      cvModal.hidden = true;
    }
    if (!lightboxModal.hidden) {
      if (e.key === "ArrowLeft") renderLightbox(lightboxIdx - 1);
      if (e.key === "ArrowRight") renderLightbox(lightboxIdx + 1);
    }
  });

  // Instant Chat Assistant (privacy-safe)
  const chatPanel = document.getElementById("chatPanel");
  const chatMessages = document.getElementById("chatMessages");
  const chatInput = document.getElementById("chatInput");

  function addMsg(role, text, viewLink) {
    const div = document.createElement("div");
    div.className = `msg ${role}`;
    div.textContent = text;
    if (viewLink) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `Open ${viewLink.charAt(0).toUpperCase() + viewLink.slice(1)} →`;
      btn.addEventListener("click", () => {
        navigateTo(viewLink);
        chatPanel.hidden = true;
      });
      div.appendChild(btn);
    }
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function replyTo(text) {
    const q = text.toLowerCase();
    if (/hi|hello|hey|namaste/.test(q)) {
      return { text: "Hey! Ask me about Saroj's education, experience, fieldwork, tools, or how to reach him." };
    }
    if (/education|study|afu|degree/.test(q)) {
      return { text: "Saroj studies BSc Agriculture at Agriculture and Forestry University (AFU), Nepal (2023 to present).", viewLink: "experience" };
    }
    if (/experience|census|ipm|pmamp/.test(q)) {
      return { text: "He worked as an Enumerator in the Economic Census 2083 BS (2026) and completed 6 months in the Cucumber IPM Program under PMAMP.", viewLink: "experience" };
    }
    if (/fieldwork|gallery|marigold|cowpea|survey/.test(q)) {
      return { text: "His fieldwork covers NPK & FYM marigold research, a cowpea varietal trial, and an indigenous crop variety survey in Madi, Kaski.", viewLink: "gallery" };
    }
    if (/tool|npk|calculator|land|ropani|bigha|kattha|profit/.test(q)) {
      return { text: "Open the Tools page to use the NPK Fertilizer Calculator (with area conversion to ha, custom fertilizers, nutrient %, and basal/top dressing N splits), Nepal Land Converter, and Crop Profit Estimator.", viewLink: "tools" };
    }
    if (/contact|email|phone|call|linkedin|insta|facebook|reach/.test(q)) {
      return { text: "For privacy, contact details are kept hidden. Use the one-tap Email, Phone, and social buttons on the Contact page.", viewLink: "contact" };
    }
    if (/skill|excel|share|market/.test(q)) {
      return { text: "His skills include soil health & crop production, IPM & field research, Microsoft Office, and share market analysis.", viewLink: "skills" };
    }
    return { text: "Try asking about Education, Experience, Fieldwork, Tools, Skills, or Contact." };
  }

  addMsg("bot", "Hey! Ask me about Saroj's studies, fieldwork, NPK calculator tools, or how to connect.");

  document.getElementById("chatToggle").addEventListener("click", () => {
    chatPanel.hidden = !chatPanel.hidden;
  });
  document.getElementById("chatClose").addEventListener("click", () => (chatPanel.hidden = true));

  document.querySelectorAll("[data-prompt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.prompt;
      addMsg("user", p);
      const r = replyTo(p);
      addMsg("bot", r.text, r.viewLink);
    });
  });

  document.getElementById("chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = chatInput.value.trim();
    if (!val) return;
    chatInput.value = "";
    addMsg("user", val);
    const r = replyTo(val);
    addMsg("bot", r.text, r.viewLink);
  });

  // Initial calculations and route
  calcNpk();
  calcLand();
  calcProfit();
  const initialHash = window.location.hash.replace("#", "").toLowerCase();
  navigateTo(VALID_VIEWS.includes(initialHash) ? initialHash : "home", false);
})();
