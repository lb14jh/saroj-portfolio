const nav = document.getElementById("nav");
const menuBtn = document.getElementById("menu");
const pages = document.querySelectorAll("main .page");
const navLinks = document.querySelectorAll('#nav a[href^="#"]');

// Mobile menu toggle
if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuBtn.textContent = open ? "Close" : "Menu";
  });

  document.addEventListener("click", (e) => {
    if (nav.classList.contains("open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) {
      nav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Open menu");
      menuBtn.textContent = "Menu";
    }
  });
}

// Rotating hero subtitle (no synchronous reflow)
const roleRotator = document.getElementById("roleRotator");
if (roleRotator) {
  const roles = [
    "Soil Health & Agronomy",
    "Integrated Pest Management",
    "Field Research & Surveys",
    "Agribusiness & Share Markets",
  ];
  let roleIdx = 0;
  setInterval(() => {
    roleIdx = (roleIdx + 1) % roles.length;
    roleRotator.classList.add("reset");
    roleRotator.textContent = roles[roleIdx];
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        roleRotator.classList.remove("reset");
      });
    });
  }, 3000);
}

// Direct one-tap contact buttons (keeps email, phone, and profile URLs hidden)
function triggerLink(href, external = false) {
  const a = document.createElement("a");
  a.href = href;
  if (external) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const directActions = {
  email: () => {
    const u = ["sarojgaire", "2004"].join("");
    const d = ["gmail", "com"].join(".");
    triggerLink("mailto:" + u + "@" + d);
  },
  phone: () => {
    const p = ["+977", "97021", "06744"];
    triggerLink("tel:" + p.join(""));
  },
  linkedin: () => triggerLink(["https://www.linkedin.com/in/", "saroj-gaire-08b3b53b7"].join(""), true),
  instagram: () => triggerLink(["https://www.instagram.com/", "sarojgaire2004/"].join(""), true),
  facebook: () => triggerLink(["https://www.facebook.com/", "sarojgaire2004"].join(""), true),
};

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-contact]");
  if (!btn) return;
  const action = directActions[btn.dataset.contact];
  if (action) action();
});

// Switch page so ONLY the selected view shows
function showPage(id, updateHash = true) {
  const target = document.querySelector(id) || document.getElementById("home");
  if (!target) return;
  const targetId = "#" + target.id;
  pages.forEach((p) => p.classList.remove("active-page"));
  requestAnimationFrame(() => {
    target.classList.add("active-page");
  });
  navLinks.forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === targetId);
  });
  if (nav && menuBtn) {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
    menuBtn.textContent = "Menu";
  }
  window.scrollTo({ top: 0, behavior: "auto" });
  if (updateHash && window.location.hash !== targetId) {
    history.pushState(null, "", targetId);
  }
}

// Handle all internal links
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const id = link.getAttribute("href");
    if (!id || id === "#" || !document.querySelector(id)) return;
    e.preventDefault();
    showPage(id);
  });
});

// Browser Back/Forward & direct URL hash support
window.addEventListener("hashchange", () => {
  showPage(window.location.hash || "#home", false);
});
if (window.location.hash && document.querySelector(window.location.hash)) {
  showPage(window.location.hash, false);
}

// Back to top
const backTop = document.getElementById("backTop");
if (backTop) {
  backTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Gallery filter tabs
const gal = document.getElementById("gal");
document.querySelectorAll(".tabs button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tabs button").forEach((b) => {
      b.classList.remove("on");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("on");
    btn.setAttribute("aria-selected", "true");
    if (!gal) return;
    const f = btn.dataset.f;
    gal.querySelectorAll("figure").forEach((fig) => {
      fig.style.display = f === "all" || fig.dataset.t === f ? "" : "none";
    });
  });
});

// Contact form inline AJAX submit (Formspree)
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const contactSubmit = document.getElementById("contactSubmit");
if (contactForm && formStatus && contactSubmit) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    contactSubmit.disabled = true;
    contactSubmit.textContent = "Sending...";
    formStatus.className = "form-status";
    formStatus.textContent = "";
    try {
      const res = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        formStatus.className = "form-status ok";
        formStatus.textContent = "Message sent! Thank you for reaching out.";
        contactForm.reset();
      } else {
        formStatus.className = "form-status err";
        formStatus.textContent =
          "Could not send right now. Please tap the Email button to send directly.";
      }
    } catch {
      formStatus.className = "form-status err";
      formStatus.textContent =
        "Network error. Please tap the Email button to send directly.";
    } finally {
      contactSubmit.disabled = false;
      contactSubmit.textContent = "Send Message";
    }
  });
}

// Chatbot logic: instant millisecond replies, natural tone, keeps contact links private
const chatBtn = document.getElementById("chatBtn");
const chatPanel = document.getElementById("chatPanel");
const chatClose = document.getElementById("chatClose");
const chatLog = document.getElementById("chatLog");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

function toggleChat(force) {
  if (!chatPanel || !chatBtn) return;
  const isOpen =
    typeof force === "boolean"
      ? force
      : !chatPanel.classList.contains("open");
  chatPanel.classList.toggle("open", isOpen);
  chatBtn.setAttribute("aria-expanded", String(isOpen));
  chatBtn.setAttribute(
    "aria-label",
    isOpen ? "Close chat assistant" : "Open chat assistant"
  );
  if (isOpen && chatInput) {
    chatInput.focus();
  } else if (!isOpen) {
    chatBtn.focus();
  }
}

if (chatBtn) chatBtn.addEventListener("click", () => toggleChat());
if (chatClose) chatClose.addEventListener("click", () => toggleChat(false));

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (chatPanel && chatPanel.classList.contains("open")) {
    toggleChat(false);
  }
  if (nav && nav.classList.contains("open") && menuBtn) {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
    menuBtn.textContent = "Menu";
    menuBtn.focus();
  }
});

function addMsg(text, who, link) {
  if (!chatLog) return;
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.textContent = text;
  if (link) {
    const a = document.createElement("a");
    a.href = "#" + link.id;
    a.className = "chat-nav-link";
    a.textContent = "Open " + link.title + " \u2192";
    a.addEventListener("click", (e) => {
      e.preventDefault();
      showPage("#" + link.id);
      if (window.innerWidth < 768) toggleChat(false);
    });
    div.appendChild(document.createElement("br"));
    div.appendChild(a);
  }
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

const STOP = new Set(
  (
    "a an the and or of to in on at for with is are was were be been am i you your yours my me we our it its " +
    "this that these those do does did can could would should will tell about what whats who which when where why how " +
    "please any some there their his he she him her has have had from by as into than then so if not no yes also very " +
    "just give show want like saroj hi hello hey ok okay"
  ).split(" ")
);

const SYN = {
  study: "bsc agriculture university afu education",
  studying: "bsc agriculture university afu education",
  studies: "bsc agriculture university afu education",
  education: "bsc agriculture university afu",
  degree: "bsc agriculture university afu",
  college: "university afu",
  university: "university afu",
  qualification: "bsc agriculture university afu",
  job: "experience enumerator census ipm",
  work: "experience enumerator census ipm fieldwork",
  worked: "experience enumerator census ipm fieldwork",
  working: "experience enumerator census ipm fieldwork",
  experience: "experience enumerator census ipm",
  skill: "skills",
  stock: "share market",
  share: "share market",
  nepse: "share market",
  trading: "share market",
  invest: "share market",
  investment: "share market",
  analysing: "analysis share market",
  analyzing: "analysis share market",
  excel: "microsoft office powerpoint word",
  word: "microsoft office powerpoint excel",
  powerpoint: "microsoft office excel word",
  ppt: "microsoft office powerpoint",
  office: "microsoft office powerpoint excel word",
  computer: "microsoft office",
  live: "location butwal nepal",
  from: "location butwal nepal",
  where: "location butwal nepal",
  address: "location butwal nepal",
  city: "location butwal nepal",
  located: "location butwal nepal",
  project: "fieldwork research trial survey",
  photo: "fieldwork",
  gallery: "fieldwork",
  research: "research trial marigold cowpea fieldwork",
  trial: "trial cowpea marigold fieldwork",
  survey: "survey fieldwork madi kaski",
  hire: "collaborations contact fieldwork research agribusiness",
  collaborate: "collaborations contact fieldwork research agribusiness",
  collaboration: "collaborations contact fieldwork research agribusiness",
  pest: "integrated pest management ipm cucumber",
  insect: "integrated pest management ipm cucumber",
  census: "economic census enumerator 2083",
  farmer: "farmers agriculture",
  farming: "farming agriculture soil crop",
  crop: "crop production soil",
  fertilizer: "npk manure nutrient",
  npk: "npk manure nutrient marigold",
  business: "agribusiness economics",
  interest: "interests soil agribusiness share market",
  hobby: "interests soil agribusiness share market",
};

const TOPIC = {
  contact: "contact",
  skill: "skills",
  experience: "experience",
  education: "experience",
  fieldwork: "gallery",
  portfolio: "gallery",
  gallery: "gallery",
};

const KB_SELECTOR =
  ".hero .txt, .stat-item, .home-focus-head, .focus-box, .cta-banner .wrap, .about-left, .about-right, .card, .port-head h3, figure, .skill-card, .focus-topics";

function stem(w) {
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

function words(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function tokens(text) {
  return words(text)
    .filter((w) => !STOP.has(w))
    .map(stem);
}

function expandQuery(q) {
  const out = new Set();
  words(q)
    .filter((w) => !STOP.has(w))
    .forEach((w) => {
      const s = stem(w);
      out.add(s);
      const mapped = SYN[w] || SYN[s];
      if (mapped) tokens(mapped).forEach((t) => out.add(t));
    });
  return [...out];
}

function chunkText(el) {
  const c = el.cloneNode(true);
  c.querySelectorAll(
    ".btn, button, .focus-link, .hero-btns, img, .icon, .skill-badge, .crumb, script"
  ).forEach((n) => n.remove());
  let out = "";
  const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode.nodeValue
      .replace(/[\u2192\u2191\u2193\u270E\u273F\u2605]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!t) continue;
    out += out ? (/[.:!?]$/.test(out) ? " " : ". ") + t : t;
  }
  return out;
}

function shorten(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const idx = cut.lastIndexOf(" ");
  return (idx > 0 ? cut.slice(0, idx) : cut) + "\u2026";
}

function buildKB() {
  const kb = [];
  const seen = new Set();
  document.querySelectorAll("main .page").forEach((sec) => {
    const h = sec.querySelector(".page-banner h2, .page-banner h1");
    const title = h ? h.textContent.trim() : "Home";
    sec.querySelectorAll(KB_SELECTOR).forEach((el) => {
      const text = chunkText(el);
      if (text.length < 12 || seen.has(text)) return;
      seen.add(text);
      kb.push({
        id: sec.id,
        title,
        text,
        weight: el.matches(".stat-item") ? 0.6 : 1,
        words: new Set(tokens(text + " " + title)),
      });
    });
  });
  const df = {};
  kb.forEach((c) => c.words.forEach((w) => (df[w] = (df[w] || 0) + 1)));
  kb.df = df;
  return kb;
}

const KB = buildKB();
let lastRanked = [];

function rank(q) {
  const qt = expandQuery(q);
  const n = KB.length;
  return KB.map((c) => {
    let score = 0;
    qt.forEach((t) => {
      if (c.words.has(t) && KB.df[t]) score += Math.log(1 + n / KB.df[t]);
    });
    return { c, score: (score * c.weight) / (1 + c.words.size / 80) };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

function answer(q) {
  const raw = q.toLowerCase().trim().replace(/[?!.,]+$/g, "");
  const contactLink = { id: "contact", title: "Contact Me" };

  if (/^(hi+|hii+|hello+|hey+|helo+|namaste|yo|good (morning|afternoon|evening))\b/.test(raw)) {
    lastRanked = [];
    return {
      text: "Hey! Nice to meet you. Ask me about Saroj's studies, experience, fieldwork, skills, or how to contact him.",
    };
  }
  if (/^(how are you|how r u|whats up|what's up|k cha|sanchai)\b/.test(raw)) {
    lastRanked = [];
    return {
      text: "Doing great, thanks for asking! What would you like to know about Saroj?",
    };
  }
  if (/\b(thanks|thank you|thx|ty|dhanyabad)\b/.test(raw)) {
    lastRanked = [];
    return { text: "Anytime! Let me know if you want to check anything else." };
  }
  if (/\b(bye|goodbye|see you|take care)\b/.test(raw)) {
    lastRanked = [];
    return { text: "Take care! Thanks for visiting Saroj's website." };
  }
  if (/^(ok|okay|cool|nice|great|got it)$/.test(raw)) {
    lastRanked = [];
    return {
      text: "Glad that helped! Ask about his experience, fieldwork, skills, or contact info anytime.",
    };
  }
  if (/\b(email|mail|gmail|phone|mobile|call|whatsapp|telephone|number|linkedin|instagram|insta|ig|facebook|fb|contact|reach|hire)\b/.test(raw)) {
    lastRanked = [];
    return {
      text: "For privacy, email, phone, and social links aren't shown openly. Open the Contact page and tap Email, Phone, LinkedIn, Instagram, or Facebook to connect directly.",
      link: contactLink,
    };
  }
  if (/\b(cv|resume|curriculum)\b/.test(raw)) {
    lastRanked = [];
    return {
      text: 'You can download Saroj\'s CV using the "Download CV" button in the top menu.',
    };
  }
  if (/^(more|tell me more|continue|go on|next|and)$/.test(raw)) {
    const next = lastRanked.shift();
    if (next) {
      return {
        text: shorten(next.c.text, 330),
        link: { id: next.c.id, title: next.c.title },
      };
    }
    return {
      text: "That's everything I have on that topic. Feel free to ask something else!",
    };
  }

  const sig = tokens(raw);
  const topicWord = sig.find((w) => TOPIC[w]);
  if (topicWord && sig.length <= 2) {
    const id = TOPIC[topicWord];
    const parts = KB.filter(
      (c) => c.id === id && !c.text.startsWith("Focus areas")
    );
    if (parts.length) {
      lastRanked = [];
      const text = parts
        .slice(0, 5)
        .map((c) => "\u2022 " + shorten(c.text, 190))
        .join("\n");
      return { text, link: { id, title: parts[0].title } };
    }
  }

  if (/\b(who are you|your name|who is saroj|introduce|about yourself|about you)\b/.test(raw)) {
    lastRanked = [];
    return {
      text: "Saroj Gaire is a BSc Agriculture student at AFU in Nepal (2023 to present) from Butwal. He focuses on soil health and agribusiness, has hands-on census and IPM experience, and follows the share market in his free time.",
      link: { id: "about", title: "About Me" },
    };
  }

  const ranked = rank(raw);
  if (!ranked.length || ranked[0].score < 1.15) {
    lastRanked = [];
    return {
      text: "I'm mainly here to chat about Saroj's website — his studies, experience, fieldwork, skills, or how to contact him.",
      link: contactLink,
    };
  }

  const best = ranked[0];
  let text = shorten(best.c.text, 330);
  const second = ranked[1];
  if (second && second.score >= best.score * 0.85 && second.c.text !== best.c.text) {
    text += "\n\n" + shorten(second.c.text, 200);
    lastRanked = ranked.slice(2, 8);
  } else {
    lastRanked = ranked.slice(1, 8);
  }
  return { text, link: { id: best.c.id, title: best.c.title } };
}

function sendQuery(text) {
  const clean = text.trim();
  if (!clean) return;
  addMsg(clean, "user");
  const r = answer(clean);
  addMsg(r.text, "bot", r.link);
}

if (chatForm && chatInput) {
  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    sendQuery(chatInput.value);
    chatInput.value = "";
    chatInput.focus();
  });
}

document.querySelectorAll("#chatQuick button").forEach((b) => {
  b.addEventListener("click", () => sendQuery(b.textContent || ""));
});
