(function () {
  'use strict';

  const VIEWS = ['home', 'about', 'experience', 'gallery', 'skills', 'tools', 'contact'];
  const FORMSPREE_URL = 'https://formspree.io/f/mdezggzl';

  const ROLES = [
    'Soil Health & Agronomy',
    'Integrated Pest Management',
    'Field Research & Surveys',
    'Agribusiness & Share Markets',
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

  const AREA_LABELS = {
    ha: 'Hectare (ha)',
    m2: 'Square Meters (m²)',
    ropani: 'Ropani (Hill)',
    aana: 'Aana (Hill)',
    bigha: 'Bigha (Terai)',
    kattha: 'Kattha (Terai)',
    dhur: 'Dhur (Terai)',
    acre: 'Acre',
  };

  const AREA_SHORT = {
    ha: 'ha',
    m2: 'm²',
    ropani: 'Ropani',
    aana: 'Aana',
    bigha: 'Bigha',
    kattha: 'Kattha',
    dhur: 'Dhur',
    acre: 'Acre',
  };

  const N_SOURCES = {
    urea: { label: 'Urea', nPct: 46 },
    as: { label: 'Ammonium Sulfate', nPct: 21 },
    can: { label: 'CAN', nPct: 26 },
    custom: { label: 'Custom N', nPct: 46 },
  };

  const P_SOURCES = {
    dap: { label: 'DAP', pPct: 46, nPct: 18 },
    ssp: { label: 'SSP', pPct: 16, nPct: 0 },
    tsp: { label: 'TSP', pPct: 46, nPct: 0 },
    custom: { label: 'Custom P', pPct: 46, nPct: 0 },
  };

  const K_SOURCES = {
    mop: { label: 'MOP', kPct: 60 },
    sop: { label: 'SOP', kPct: 50 },
    custom: { label: 'Custom K', kPct: 60 },
  };

  const FIELDWORK = [
    {
      meta: 'Research · Research Trial Plot',
      title: 'Effect of NPK and Farm Manure on Marigold',
      desc: 'Field research evaluating the growth response of marigold to balanced NPK fertilizer and farmyard manure treatments across replicated plots.',
      src: 'field3.jpg',
    },
    {
      meta: 'Research · Kaski Field Site',
      title: 'Varietal Trial on Cowpea',
      desc: 'Collaborative varietal trial comparing cowpea performance in prepared field plots with fellow agriculture students.',
      src: 'field2.jpg',
    },
    {
      meta: 'Survey · Madi, Kaski',
      title: 'Survey and Documentation of Indigenous Crop Varieties',
      desc: 'Household and community survey documenting local indigenous crop varieties and seed practices alongside farmers in Madi, Kaski.',
      src: 'field1.jpg',
    },
  ];

  const fmt = (n, d = 2) =>
    Number.isFinite(n)
      ? n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d })
      : '0';

  const fmtWeight = (kg) => {
    if (!Number.isFinite(kg) || kg <= 0) return '0 kg';
    return kg < 1 ? `${fmt(kg * 1000, 1)} g` : `${fmt(kg, 2)} kg`;
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2400);
  }

  function triggerContact(type) {
    const a = document.createElement('a');
    if (type === 'email') {
      a.href = `mailto:${['sarojgaire', '2004'].join('')}@${['gmail', 'com'].join('.')}`;
      showToast('Opening Email...');
    } else if (type === 'phone') {
      a.href = `tel:${['+977', '97021', '06744'].join('')}`;
      showToast('Opening Phone...');
    } else {
      const urls = {
        linkedin: ['https://www.linkedin.com/in/', 'saroj-gaire-08b3b53b7'].join(''),
        instagram: ['https://www.instagram.com/', 'sarojgaire2004/'].join(''),
        facebook: ['https://www.facebook.com/', 'sarojgaire2004'].join(''),
      };
      a.href = urls[type];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      showToast(`Opening ${type.charAt(0).toUpperCase() + type.slice(1)}...`);
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // Word-by-word heading animation helper
  function replayWords(section) {
    section.querySelectorAll('[data-word-reveal]').forEach((el) => {
      const raw = el.dataset.rawText || el.textContent.trim();
      el.dataset.rawText = raw;
      el.innerHTML = '';
      raw.split(/\s+/).forEach((word, i) => {
        const s = document.createElement('span');
        s.className = 'word-rise';
        s.style.animationDelay = `${100 + i * 75}ms`;
        s.textContent = word;
        el.appendChild(s);
      });
    });
  }

  // Navigation & AVEO 3D transitions
  let currentView = 'home';
  let navTimer = null;
  const mobileNav = document.getElementById('mobile-nav');
  const menuToggle = document.getElementById('menu-toggle');
  const menuIcon = document.getElementById('menu-icon');
  const menuLabel = document.getElementById('menu-label');
  const navIndicator = document.getElementById('nav-indicator');
  const desktopNav = document.getElementById('desktop-nav');
  const routeGlide = document.getElementById('route-glide');

  function closeMobileMenu() {
    mobileNav.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuIcon.innerHTML = '&#9776;';
    menuLabel.textContent = 'Menu';
  }

  function updateIndicator() {
    const active = desktopNav.querySelector(`.nav-link[data-nav="${currentView}"]`);
    if (!active) return;
    const navRect = desktopNav.getBoundingClientRect();
    const linkRect = active.getBoundingClientRect();
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translate3d(${linkRect.left - navRect.left}px, 0, 0)`;
  }

  function navigateTo(view, updateHash = true) {
    if (!VIEWS.includes(view)) view = 'home';
    closeMobileMenu();

    if (view === currentView) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const fromEl = document.getElementById(`view-${currentView}`);
    const toEl = document.getElementById(`view-${view}`);
    const forward = VIEWS.indexOf(view) >= VIEWS.indexOf(currentView);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    clearTimeout(navTimer);
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.remove('pt-outgoing', 'pt-incoming', 'pt-out-forward', 'pt-in-forward', 'pt-out-backward', 'pt-in-backward');
      if (sec !== fromEl && sec !== toEl) sec.hidden = true;
    });

    toEl.hidden = false;
    replayWords(toEl);

    if (reduce) {
      fromEl.hidden = true;
    } else {
      fromEl.classList.add('pt-outgoing', forward ? 'pt-out-forward' : 'pt-out-backward');
      toEl.classList.add('pt-incoming', forward ? 'pt-in-forward' : 'pt-in-backward');
      navTimer = setTimeout(() => {
        fromEl.hidden = true;
        fromEl.classList.remove('pt-outgoing', 'pt-out-forward', 'pt-out-backward');
        toEl.classList.remove('pt-incoming', 'pt-in-forward', 'pt-in-backward');
      }, 600);
    }

    currentView = view;
    document.querySelectorAll('.nav-link, .mobile-link').forEach((a) => {
      a.classList.toggle('active', a.dataset.nav === view);
    });
    updateIndicator();

    routeGlide.classList.remove('is-running');
    void routeGlide.offsetWidth;
    routeGlide.classList.add('is-running');

    window.scrollTo({ top: 0, behavior: 'auto' });
    if (updateHash && window.location.hash !== `#${view}`) {
      history.pushState(null, '', `#${view}`);
    }
  }

  document.addEventListener('click', (e) => {
    const navTarget = e.target.closest('[data-nav]');
    if (navTarget) {
      e.preventDefault();
      navigateTo(navTarget.dataset.nav);
      return;
    }
    const direct = e.target.closest('[data-direct]');
    if (direct) {
      triggerContact(direct.dataset.direct);
      return;
    }
    const close = e.target.closest('[data-close]');
    if (close) {
      document.getElementById(close.dataset.close).hidden = true;
    }
  });

  menuToggle.addEventListener('click', () => {
    if (window.innerWidth > 1024) {
      closeMobileMenu();
      return;
    }
    const open = mobileNav.hidden;
    mobileNav.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuIcon.innerHTML = open ? '&times;' : '&#9776;';
    menuLabel.textContent = open ? 'Close' : 'Menu';
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) closeMobileMenu();
    updateIndicator();
  });

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '').toLowerCase();
    navigateTo(VIEWS.includes(h) ? h : 'home', false);
  });

  document.getElementById('scroll-top').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Hero role rotator
  let roleIdx = 0;
  const heroRole = document.getElementById('hero-role');
  setInterval(() => {
    roleIdx = (roleIdx + 1) % ROLES.length;
    heroRole.textContent = ROLES[roleIdx];
  }, 3000);

  // Gallery filter + Lightbox
  document.querySelectorAll('.filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      document.querySelectorAll('#gallery-grid [data-cat]').forEach((card) => {
        card.hidden = f !== 'ALL' && card.dataset.cat !== f;
      });
    });
  });

  let lbIdx = 0;
  const lbModal = document.getElementById('lightbox-modal');
  function openLightbox(idx) {
    lbIdx = (idx + FIELDWORK.length) % FIELDWORK.length;
    const item = FIELDWORK[lbIdx];
    document.getElementById('lb-meta').textContent = item.meta;
    document.getElementById('lb-img').src = item.src;
    document.getElementById('lb-img').alt = item.title;
    document.getElementById('lb-title').textContent = item.title;
    document.getElementById('lb-desc').textContent = item.desc;
    lbModal.hidden = false;
  }

  document.addEventListener('click', (e) => {
    const trg = e.target.closest('[data-lightbox]');
    if (trg) openLightbox(Number(trg.dataset.lightbox));
  });
  document.getElementById('lb-prev').addEventListener('click', () => openLightbox(lbIdx - 1));
  document.getElementById('lb-next').addEventListener('click', () => openLightbox(lbIdx + 1));

  // CV Preview Modal
  document.getElementById('open-cv-btn').addEventListener('click', () => {
    document.getElementById('cv-modal').hidden = false;
  });

  // Populate Area Unit dropdowns
  const npkAreaUnitEl = document.getElementById('npk-area-unit');
  const landUnitEl = document.getElementById('land-unit');
  Object.keys(AREA_LABELS).forEach((key) => {
    npkAreaUnitEl.add(new Option(AREA_LABELS[key], key));
    landUnitEl.add(new Option(AREA_LABELS[key], key));
  });
  npkAreaUnitEl.value = 'ha';
  landUnitEl.value = 'ropani';

  // Tool Tabs
  const toolShell = document.getElementById('tool-shell');
  document.querySelectorAll('.tool-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tool-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const t = btn.dataset.tool;
      document.getElementById('pane-npk').hidden = t !== 'npk';
      document.getElementById('pane-land').hidden = t !== 'land';
      document.getElementById('pane-profit').hidden = t !== 'profit';
      toolShell.classList.remove('accent-emerald', 'accent-navy', 'accent-amber');
      toolShell.classList.add(t === 'npk' ? 'accent-emerald' : t === 'land' ? 'accent-navy' : 'accent-amber');
    });
  });

  // NPK Calculator
  let lastNpkSummary = '';
  function calcNpk() {
    const targetN = Math.max(0, Number(document.getElementById('npk-n').value) || 0);
    const targetP = Math.max(0, Number(document.getElementById('npk-p').value) || 0);
    const targetK = Math.max(0, Number(document.getElementById('npk-k').value) || 0);
    const areaVal = Math.max(0, Number(document.getElementById('npk-area').value) || 0);
    const areaUnit = npkAreaUnitEl.value;
    const areaM2 = areaVal * AREA_TO_M2[areaUnit];
    const areaHa = areaM2 / 10000;

    document.getElementById('npk-area-ha-display').textContent =
      areaUnit === 'ha'
        ? `${fmt(areaHa, 4)} ha (${fmt(areaM2, 0)} m²)`
        : `${fmt(areaVal, 3)} ${AREA_SHORT[areaUnit]} = ${fmt(areaHa, 5)} ha`;

    const nId = document.getElementById('n-source').value;
    const pId = document.getElementById('p-source').value;
    const kId = document.getElementById('k-source').value;
    const nPct = Math.max(0, Math.min(100, Number(document.getElementById('n-pct').value) || 0));
    const pPct = Math.max(0, Math.min(100, Number(document.getElementById('p-pct').value) || 0));
    const pNPct = Math.max(0, Math.min(100, Number(document.getElementById('p-n-pct').value) || 0));
    const kPct = Math.max(0, Math.min(100, Number(document.getElementById('k-pct').value) || 0));

    const basalNSharePct = Math.max(0, Math.min(100, Number(document.getElementById('basal-n-pct').value) || 0));
    const remainingNSharePct = Math.max(0, 100 - basalNSharePct);
    const splits = Math.max(1, Math.min(4, Math.round(Number(document.getElementById('top-splits').value) || 1)));
    document.getElementById('top-splits-label').textContent = `Remaining ${fmt(remainingNSharePct, 1)}% N split into`;

    const reqN = targetN * areaHa;
    const reqP = targetP * areaHa;
    const reqK = targetK * areaHa;

    const pQty = pPct > 0 ? reqP / (pPct / 100) : 0;
    const nFromP = pQty * (pNPct / 100);
    const basalNTarget = reqN * (basalNSharePct / 100);
    const nBasalExtra = Math.max(0, basalNTarget - nFromP);
    const nExcessAfterBasal = Math.max(0, nFromP - basalNTarget);
    const nTopExtra = Math.max(0, reqN - basalNTarget - nExcessAfterBasal);
    const nBasalQty = nPct > 0 ? nBasalExtra / (nPct / 100) : 0;
    const nTopQty = nPct > 0 ? nTopExtra / (nPct / 100) : 0;
    const nQty = nBasalQty + nTopQty;
    const kQty = kPct > 0 ? reqK / (kPct / 100) : 0;

    const nLabel = N_SOURCES[nId].label;
    const pLabel = P_SOURCES[pId].label;
    const kLabel = K_SOURCES[kId].label;

    document.getElementById('npk-res-sub').textContent =
      `${fmt(targetN, 0)}:${fmt(targetP, 0)}:${fmt(targetK, 0)} kg/ha · ` +
      (areaUnit === 'ha'
        ? `${fmt(areaHa, 4)} ha`
        : `${fmt(areaVal, 3)} ${AREA_SHORT[areaUnit]} (${fmt(areaHa, 4)} ha)`);

    document.getElementById('res-n-name').textContent = nLabel;
    document.getElementById('res-p-name').textContent = pLabel;
    document.getElementById('res-k-name').textContent = kLabel;
    document.getElementById('res-n-qty').textContent = fmtWeight(nQty);
    document.getElementById('res-p-qty').textContent = fmtWeight(pQty);
    document.getElementById('res-k-qty').textContent = fmtWeight(kQty);

    document.getElementById('res-basal-tag').textContent =
      `At planting (${fmt(basalNSharePct, 0)}% N + full P & K)`;
    document.getElementById('res-basal-rows').innerHTML = `
      <div class="result-row"><span>${nLabel}</span><strong>${fmtWeight(nBasalQty)}</strong></div>
      <div class="result-row"><span>${pLabel}</span><strong>${fmtWeight(pQty)}</strong></div>
      <div class="result-row"><span>${kLabel}</span><strong>${fmtWeight(kQty)}</strong></div>
    `;

    document.getElementById('res-top-tag').textContent =
      remainingNSharePct <= 0 || nTopQty <= 0 ? 'None' : `${fmt(remainingNSharePct, 0)}% remaining N`;

    const topRowsEl = document.getElementById('res-top-rows');
    if (remainingNSharePct <= 0 || nTopQty <= 0) {
      topRowsEl.innerHTML = `<p class="small" style="color:#cde6de;">No top dressing needed.</p>`;
    } else {
      let html = `<div class="result-row"><span>Total ${nLabel}</span><strong class="mint">${fmtWeight(nTopQty)}</strong></div>`;
      if (splits > 1) {
        const eachPct = remainingNSharePct / splits;
        for (let i = 0; i < splits; i++) {
          const ord = i === 0 ? '1st' : i === 1 ? '2nd' : i === 2 ? '3rd' : `${i + 1}th`;
          html += `<div class="result-row"><span>${ord} split (${fmt(eachPct, 1)}%)</span><strong>${fmtWeight(nTopQty / splits)}</strong></div>`;
        }
      }
      topRowsEl.innerHTML = html;
    }

    document.getElementById('res-note').textContent =
      nFromP > 0
        ? `Credits ${fmtWeight(nFromP)} N from basal ${pLabel}.` +
          (nFromP >= reqN && reqN > 0
            ? ` Basal ${pLabel} covers the full N dose.`
            : nFromP > basalNTarget
              ? ' Basal N target is covered; rest shifts to top dressing.'
              : '')
        : `No N credit from ${pLabel}; ${nLabel} splits directly.`;

    lastNpkSummary = [
      'NPK Fertilizer Schedule',
      `Recommended Dose: ${fmt(targetN, 0)}-${fmt(targetP, 0)}-${fmt(targetK, 0)} kg/ha`,
      `Area: ${areaUnit === 'ha' ? `${fmt(areaHa, 5)} ha` : `${fmt(areaVal, 3)} ${AREA_SHORT[areaUnit]} = ${fmt(areaHa, 5)} ha`}`,
      '',
      'Total Needed:',
      `- ${nLabel}: ${fmtWeight(nQty)}`,
      `- ${pLabel}: ${fmtWeight(pQty)}`,
      `- ${kLabel}: ${fmtWeight(kQty)}`,
      '',
      'Basal Dose (At Planting):',
      `- ${nLabel}: ${fmtWeight(nBasalQty)}`,
      `- ${pLabel}: ${fmtWeight(pQty)}`,
      `- ${kLabel}: ${fmtWeight(kQty)}`,
      '',
      'Top Dressing (N Only):',
      remainingNSharePct <= 0 || nTopQty <= 0
        ? '- None required'
        : splits > 1
          ? `- Total ${nLabel}: ${fmtWeight(nTopQty)} (${splits} splits of ${fmtWeight(nTopQty / splits)} each)`
          : `- ${nLabel}: ${fmtWeight(nTopQty)}`,
    ].join('\n');
  }

  document.getElementById('n-source').addEventListener('change', (e) => {
    const id = e.target.value;
    if (id !== 'custom') document.getElementById('n-pct').value = N_SOURCES[id].nPct;
    calcNpk();
  });
  document.getElementById('p-source').addEventListener('change', (e) => {
    const id = e.target.value;
    if (id !== 'custom') {
      document.getElementById('p-pct').value = P_SOURCES[id].pPct;
      document.getElementById('p-n-pct').value = P_SOURCES[id].nPct;
    }
    calcNpk();
  });
  document.getElementById('k-source').addEventListener('change', (e) => {
    const id = e.target.value;
    if (id !== 'custom') document.getElementById('k-pct').value = K_SOURCES[id].kPct;
    calcNpk();
  });

  ['npk-n', 'npk-p', 'npk-k', 'npk-area', 'npk-area-unit', 'n-pct', 'p-pct', 'p-n-pct', 'k-pct', 'basal-n-pct', 'top-splits'].forEach((id) => {
    document.getElementById(id).addEventListener('input', calcNpk);
    document.getElementById(id).addEventListener('change', calcNpk);
  });

  document.querySelectorAll('[data-basal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('basal-n-pct').value = btn.dataset.basal;
      calcNpk();
    });
  });

  document.querySelectorAll('[data-crop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [n, p, k] = btn.dataset.crop.split(',');
      document.getElementById('npk-n').value = n;
      document.getElementById('npk-p').value = p;
      document.getElementById('npk-k').value = k;
      calcNpk();
    });
  });

  const copyBtn = document.getElementById('copy-npk-btn');
  copyBtn.addEventListener('click', async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(lastNpkSummary);
      ok = true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = lastNpkSummary;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch {
        ok = false;
      }
    }
    if (ok) {
      copyBtn.textContent = 'Copied ✓';
      copyBtn.classList.add('is-copied');
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
        copyBtn.classList.remove('is-copied');
      }, 2200);
    }
  });

  // Land Converter
  function calcLand() {
    const val = Math.max(0, Number(document.getElementById('land-value').value) || 0);
    const m2 = val * AREA_TO_M2[landUnitEl.value];
    const items = [
      ['Ropani', fmt(m2 / AREA_TO_M2.ropani, 3), ''],
      ['Aana', fmt(m2 / AREA_TO_M2.aana, 2), 't-navy'],
      ['Bigha', fmt(m2 / AREA_TO_M2.bigha, 4), 't-amber'],
      ['Kattha', fmt(m2 / AREA_TO_M2.kattha, 2), ''],
      ['Square Meters', fmt(m2, 1), 't-navy'],
      ['Hectares', fmt(m2 / 10000, 4), 't-amber'],
    ];
    document.getElementById('land-results').innerHTML = items
      .map(([l, v, cls]) => `<div class="land-tile ${cls}"><dt>${l}</dt><dd>${v}</dd></div>`)
      .join('');
  }
  document.getElementById('land-value').addEventListener('input', calcLand);
  landUnitEl.addEventListener('change', calcLand);

  // Profit Estimator
  function calcProfit() {
    const y = Math.max(0, Number(document.getElementById('profit-yield').value) || 0);
    const p = Math.max(0, Number(document.getElementById('profit-price').value) || 0);
    const c = Math.max(0, Number(document.getElementById('profit-cost').value) || 0);
    const rev = y * p;
    const net = rev - c;
    const roi = c > 0 ? (net / c) * 100 : 0;
    const be = y > 0 ? c / y : 0;
    document.getElementById('pf-rev').textContent = `NPR ${fmt(rev, 0)}`;
    document.getElementById('pf-net-label').textContent = net >= 0 ? 'Net Profit' : 'Net Loss';
    const netEl = document.getElementById('pf-net');
    netEl.textContent = `NPR ${fmt(net, 0)}`;
    netEl.className = net >= 0 ? 'text-emerald' : 'text-danger';
    document.getElementById('pf-roi').textContent = `${fmt(roi, 1)}%`;
    document.getElementById('pf-be').textContent = `NPR ${fmt(be, 2)}/kg`;
  }
  ['profit-yield', 'profit-price', 'profit-cost'].forEach((id) => {
    document.getElementById(id).addEventListener('input', calcProfit);
  });

  // Save vCard & Copy Site Link
  document.getElementById('save-vcf-btn').addEventListener('click', () => {
    const email = `${['sarojgaire', '2004'].join('')}@${['gmail', 'com'].join('.')}`;
    const phone = ['+977', '97021', '06744'].join('');
    const vcf = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:Saroj Gaire',
      'ORG:Agriculture and Forestry University',
      'TITLE:BSc Agriculture Student',
      `TEL;TYPE=CELL:${phone}`,
      `EMAIL;TYPE=INTERNET:${email}`,
      'ADR;TYPE=HOME:;;Butwal;;;Nepal',
      'END:VCARD',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([vcf], { type: 'text/vcard;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Saroj_Gaire.vcf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Downloading contact card...');
  });

  document.getElementById('copy-site-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
      showToast('Portfolio link copied!');
    } catch {
      showToast('Could not copy link');
    }
  });

  // Contact Message Counter + Simple "I'm not a robot" Checkbox + Formspree
  const msgEl = document.getElementById('contact-message');
  const msgCount = document.getElementById('msg-count');
  msgEl.addEventListener('input', () => {
    msgCount.textContent = `${msgEl.value.length}/1000`;
  });

  let captchaVerified = false;
  let captchaChecking = false;
  const captchaBox = document.getElementById('captcha-box');
  const captchaBtn = document.getElementById('captcha-btn');
  const captchaCheck = document.getElementById('captcha-check');
  const captchaLabel = document.getElementById('captcha-label');
  const captchaError = document.getElementById('captcha-error');
  const submitBtn = document.getElementById('contact-submit');

  function resetCaptcha() {
    captchaVerified = false;
    captchaChecking = false;
    captchaBox.className = 'captcha-box';
    captchaBtn.setAttribute('aria-checked', 'false');
    captchaCheck.textContent = '';
    captchaLabel.textContent = "I'm not a robot";
    captchaError.hidden = true;
    submitBtn.disabled = true;
  }

  captchaBtn.addEventListener('click', () => {
    if (captchaVerified || captchaChecking) return;
    captchaChecking = true;
    captchaError.hidden = true;
    captchaBox.className = 'captcha-box is-checking';
    captchaCheck.textContent = '…';
    captchaLabel.textContent = 'Verifying...';
    setTimeout(() => {
      captchaChecking = false;
      captchaVerified = true;
      captchaBox.className = 'captcha-box is-verified';
      captchaBtn.setAttribute('aria-checked', 'true');
      captchaCheck.textContent = '✓';
      captchaLabel.textContent = "Verified — I'm not a robot";
      submitBtn.disabled = false;
    }, 550);
  });

  document.getElementById('contact-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const successEl = document.getElementById('form-success');
    const errorEl = document.getElementById('form-error');
    successEl.hidden = true;
    errorEl.hidden = true;

    const gotcha = document.getElementById('contact-gotcha').value;
    if (gotcha.trim()) {
      successEl.hidden = false;
      return;
    }
    if (!captchaVerified) {
      captchaError.hidden = false;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        form.reset();
        msgCount.textContent = '0/1000';
        resetCaptcha();
        successEl.hidden = false;
      } else {
        errorEl.hidden = false;
        submitBtn.disabled = false;
      }
    } catch {
      errorEl.hidden = false;
      submitBtn.disabled = false;
    } finally {
      submitBtn.textContent = 'Send Message';
    }
  });

  // Floating Privacy-Safe Chat Helper
  const chatPanel = document.getElementById('chat-panel');
  document.getElementById('chat-fab').addEventListener('click', () => {
    chatPanel.hidden = !chatPanel.hidden;
  });
  document.getElementById('chat-close').addEventListener('click', () => {
    chatPanel.hidden = true;
  });
  document.getElementById('chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('chat-input');
    const q = input.value.trim();
    if (!q) return;
    const msgs = document.getElementById('chat-messages');
    const u = document.createElement('p');
    u.className = 'chat-user';
    u.textContent = q;
    msgs.appendChild(u);

    const low = q.toLowerCase();
    let reply = 'Saroj Gaire studies BSc Agriculture at AFU, Nepal. Use the navigation menu to explore his Experience, Portfolio, Skills, Tools, or Contact page.';
    if (/contact|email|phone|call|number|instagram|linkedin|facebook/.test(low)) {
      reply = 'For privacy, raw contact details are hidden. Open the Contact page and tap Email, Phone, or social buttons to reach out directly.';
    } else if (/npk|tool|calc|land|ropani|bigha|profit/.test(low)) {
      reply = 'Open the Tools page for the NPK Calculator (with copy option), Nepal Land Converter, and Profit Estimator.';
    } else if (/field|trial|marigold|cowpea|survey|ipm|cucumber/.test(low)) {
      reply = 'Check the Experience and Portfolio pages for his Economic Census work, 6-month PMAMP cucumber IPM program, marigold NPK trial, and cowpea trial.';
    } else if (/skill|share|market|excel|office/.test(low)) {
      reply = 'His core strengths include Soil Health & Crop Production, Field Research & IPM, Microsoft Office, and Share Market Analysis.';
    }

    const b = document.createElement('p');
    b.className = 'chat-bot';
    b.textContent = reply;
    msgs.appendChild(b);
    msgs.scrollTop = msgs.scrollHeight;
    input.value = '';
  });

  // Command Palette (Ctrl+K)
  const paletteModal = document.getElementById('palette-modal');
  const paletteSearch = document.getElementById('palette-search');
  const paletteList = document.getElementById('palette-list');
  const PALETTE_ITEMS = [
    { label: 'Home', hint: 'Page', run: () => navigateTo('home') },
    { label: 'About Me', hint: 'Page', run: () => navigateTo('about') },
    { label: 'Experience', hint: 'Page', run: () => navigateTo('experience') },
    { label: 'Portfolio / Fieldwork', hint: 'Page', run: () => navigateTo('gallery') },
    { label: 'Skills & Interests', hint: 'Page', run: () => navigateTo('skills') },
    { label: 'Agriculture Toolkit (NPK / Land / Profit)', hint: 'Tools', run: () => navigateTo('tools') },
    { label: 'Contact Me', hint: 'Page', run: () => navigateTo('contact') },
    { label: 'Preview CV', hint: 'Action', run: () => (document.getElementById('cv-modal').hidden = false) },
    { label: 'Send an Email', hint: 'Direct', run: () => triggerContact('email') },
    { label: 'Call Directly', hint: 'Direct', run: () => triggerContact('phone') },
  ];

  function renderPalette(q = '') {
    const low = q.toLowerCase();
    paletteList.innerHTML = '';
    PALETTE_ITEMS.filter((i) => i.label.toLowerCase().includes(low)).forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-item';
      btn.innerHTML = `<span>${item.label}</span><span class="muted small">${item.hint}</span>`;
      btn.addEventListener('click', () => {
        paletteModal.hidden = true;
        item.run();
      });
      paletteList.appendChild(btn);
    });
  }

  document.getElementById('open-palette-btn').addEventListener('click', () => {
    renderPalette();
    paletteSearch.value = '';
    paletteModal.hidden = false;
    setTimeout(() => paletteSearch.focus(), 20);
  });
  paletteSearch.addEventListener('input', (e) => renderPalette(e.target.value));

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      renderPalette();
      paletteSearch.value = '';
      paletteModal.hidden = !paletteModal.hidden;
      if (!paletteModal.hidden) setTimeout(() => paletteSearch.focus(), 20);
    }
    if (e.key === 'Escape') {
      paletteModal.hidden = true;
      lbModal.hidden = true;
      document.getElementById('cv-modal').hidden = true;
      chatPanel.hidden = true;
      closeMobileMenu();
    }
  });

  [paletteModal, lbModal, document.getElementById('cv-modal')].forEach((m) => {
    m.addEventListener('click', (e) => {
      if (e.target === m) m.hidden = true;
    });
  });

  // Init
  const initHash = window.location.hash.replace('#', '').toLowerCase();
  if (VIEWS.includes(initHash) && initHash !== 'home') {
    document.getElementById('view-home').hidden = true;
    document.getElementById(`view-${initHash}`).hidden = false;
    currentView = initHash;
    document.querySelectorAll('.nav-link, .mobile-link').forEach((a) => {
      a.classList.toggle('active', a.dataset.nav === currentView);
    });
  }
  replayWords(document.getElementById(`view-${currentView}`));
  updateIndicator();
  calcNpk();
  calcLand();
  calcProfit();
})();
