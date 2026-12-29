const nav = document.getElementById("nav");
const menuBtn = document.getElementById("menu");
const pages = document.querySelectorAll("main .page");
const navLinks = document.querySelectorAll('#nav a[href^="#"]');

// Mobile menu toggle
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});

// Switch page so ONLY the selected option is shown (with entrance animation)
function showPage(id, updateHash = true) {
  const target = document.querySelector(id) || document.getElementById("home");
  const targetId = "#" + target.id;

  pages.forEach((p) => p.classList.remove("active-page"));
  void target.offsetWidth; // restart CSS entrance animation
  target.classList.add("active-page");

  navLinks.forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === targetId);
  });

  nav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (updateHash && window.location.hash !== targetId) {
    history.pushState(null, "", targetId);
  }
}

// Handle all internal links (menu, logo, hero buttons, home focus links, breadcrumbs)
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

// Back to top of current page
document.getElementById("backTop").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Gallery filter tabs
const gal = document.getElementById("gal");
document.querySelectorAll(".tabs button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".tabs button")
      .forEach((b) => b.classList.remove("on"));
    btn.classList.add("on");
    const f = btn.dataset.f;
    gal.classList.toggle("all-view", f === "all");
    gal.querySelectorAll("figure").forEach((fig) => {
      fig.style.display = f === "all" || fig.dataset.t === f ? "" : "none";
    });
  });
});

// Chatbot logic: answers come from the text on this website itself
const chatBtn = document.getElementById("chatBtn");
const chatPanel = document.getElementById("chatPanel");
const chatClose = document.getElementById("chatClose");
const chatLog = document.getElementById("chatLog");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

function toggleChat(force) {
  const isOpen =
    typeof force === "boolean"
      ? force
      : !chatPanel.classList.contains("open");
  chatPanel.classList.toggle("open", isOpen);
  chatBtn.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) setTimeout(() => chatInput.focus(), 200);
}
chatBtn.addEventListener("click", () => toggleChat());
chatClose.addEventListener("click", () => toggleChat(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleChat(false);
});

function addMsg(text, who, link) {
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.style.whiteSpace = "pre-line";
  div.textContent = text;
  if (link) {
    const a = document.createElement("a");
    a.href = "#" + link.id;
    a.textContent = "Open " + link.title + " \u2192";
    a.style.cssText =
      "display:block;margin-top:6px;color:var(--coral);font-weight:500;text-decoration:underline";
    a.addEventListener("click", (e) => {
      e.preventDefault();
      showPage("#" + link.id);
    });
    div.appendChild(a);
  }
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

// Words that carry no meaning for matching
const STOP = new Set(
  (
    "a an the and or of to in on at for with is are was were be been am i you your yours my me we our it its " +
    "this that these those do does did can could would should will tell about what whats who which when where why how " +
    "please any some there their his he she him her has have had from by as into than then so if not no yes also very " +
    "just give show want like saroj hi hello hey ok okay"
  ).split(" ")
);

// Different ways to ask for the same thing
const SYN = {
  study: "bsc agriculture university afu education",
  studying: "bsc agriculture university afu education",
  education: "bsc agriculture university afu",
  degree: "bsc agriculture university afu",
  college: "university afu",
  university: "university afu",
  qualification: "bsc agriculture university afu",
  job: "experience enumerator census ipm",
  jobs: "experience enumerator census ipm",
  work: "experience enumerator census ipm fieldwork",
  worked: "experience enumerator census ipm fieldwork",
  working: "experience enumerator census ipm fieldwork",
  experience: "experience enumerator census ipm",
  skill: "skills",
  good: "skills",
  know: "skills",
  stock: "share market",
  stocks: "share market",
  shares: "share market",
  share: "share market",
  nepse: "share market",
  trading: "share market",
  invest: "share market",
  investment: "share market",
  excel: "microsoft office powerpoint word",
  word: "microsoft office powerpoint excel",
  powerpoint: "microsoft office excel word",
  ppt: "microsoft office powerpoint",
  office: "microsoft office powerpoint excel word",
  computer: "microsoft office",
  live: "location butwal nepal",
  lives: "location butwal nepal",
  from: "location butwal nepal",
  where: "location butwal nepal",
  address: "location butwal nepal",
  city: "location butwal nepal",
  located: "location butwal nepal",
  insta: "instagram",
  ig: "instagram",
  fb: "facebook",
  mail: "email",
  gmail: "email",
  linkedin: "linkedin",
  project: "fieldwork research trial survey",
  projects: "fieldwork research trial survey",
  photo: "fieldwork",
  photos: "fieldwork",
  gallery: "fieldwork",
  research: "research trial marigold cowpea fieldwork",
  trial: "trial cowpea marigold fieldwork",
  survey: "survey fieldwork madi kaski",
  hire: "collaborations contact fieldwork research agribusiness",
  collaborate: "collaborations contact fieldwork research agribusiness",
  collaboration: "collaborations contact fieldwork research agribusiness",
  pest: "integrated pest management ipm cucumber",
  insect: "integrated pest management ipm cucumber",
  census: "economic census enumerator",
  farmer: "farmers agriculture",
  farming: "farming agriculture soil crop",
  crop: "crop production soil",
  crops: "crop production soil",
  fertilizer: "npk manure nutrient",
  npk: "npk manure nutrient marigold",
  business: "agribusiness economics",
  interest: "interests soil agribusiness share market",
  interests: "interests soil agribusiness share market",
  hobby: "interests soil agribusiness share market",
  hobbies: "interests soil agribusiness share market",
  publication: "publications research",
  publications: "publications research",
  paper: "publications research",
  language: "languages",
  age: "bsc agriculture 2023",
};

// Single topic words: answer with a short summary of that whole page
const TOPIC = {
  contact: "contact",
  skill: "skills",
  skills: "skills",
  experience: "experience",
  fieldwork: "gallery",
  portfolio: "gallery",
  gallery: "gallery",
};

const KB_SELECTOR =
  ".hero .txt, .stat-item, .home-focus-head, .focus-box, .cta-banner .wrap, .about-left, .about-right, .card, .port-head h3, figure, .skill-card, .tags, .contact-left > p, .contact-meta > div";

function stem(w) {
  return w.length > 3 && w.endsWith("s") && !w.endsWith("ss")
    ? w.slice(0, -1)
    : w;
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
      out.add(stem(w));
      const s = SYN[w] || SYN[stem(w)];
      if (s) tokens(s).forEach((t) => out.add(t));
    });
  return [...out];
}

function chunkText(el) {
  if (el.classList.contains("tags")) {
    return (
      "Skills and interests: " +
      [...el.querySelectorAll("span")]
        .map((s) => s.textContent.trim())
        .join(", ") +
      "."
    );
  }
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
  return cut.slice(0, cut.lastIndexOf(" ")) + "\u2026";
}

let KB = null;
let lastRanked = [];

function buildKB() {
  const kb = [];
  const seen = new Set();
  document.querySelectorAll("main .page").forEach((sec) => {
    const h = sec.querySelector(".page-banner h2");
    const title = h ? h.textContent.trim() : "Home";
    sec.querySelectorAll(KB_SELECTOR).forEach((el) => {
      if (el.querySelector("#showPhone, a[href^='tel:']")) return;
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

function rank(q) {
  const qt = expandQuery(q);
  const n = KB.length;
  return KB.map((c) => {
    let score = 0;
    qt.forEach((t) => {
      if (c.words.has(t)) score += Math.log(1 + n / KB.df[t]);
    });
    return { c, score: (score * c.weight) / (1 + c.words.size / 80) };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

function answer(q) {
  const raw = q.toLowerCase().trim();
  const contactLink = { id: "contact", title: "Contact Me" };

  if (/^(hi+|hello+|hey+|namaste|good (morning|afternoon|evening))\b/.test(raw))
    return {
      text: "Hello! I'm the assistant for Saroj's website. Ask me about his education, experience, fieldwork, skills or how to get in touch.",
    };
  if (/\b(thanks|thank you|thx)\b/.test(raw))
    return { text: "You're welcome! Is there anything else you'd like to know?" };
  if (/\b(bye|goodbye|see you)\b/.test(raw))
    return { text: "Goodbye! Thanks for visiting Saroj's website." };
  if (/how are you/.test(raw))
    return {
      text: "I'm doing well, thank you! What would you like to know about Saroj?",
    };
  if (/\b(phone|mobile|call|whatsapp|telephone)\b/.test(raw) || /\bnumber\b/.test(raw))
    return {
      text: "The phone number is hidden to avoid spam. Open the Contact page and click \"Show phone number\".",
      link: contactLink,
    };
  if (/\b(cv|resume|curriculum)\b/.test(raw))
    return {
      text: "You can download Saroj's CV with the \"Download CV\" button in the top menu.",
    };

  if (!KB) KB = buildKB();

  if (/^(more|tell me more|continue|go on|next|and)\??$/.test(raw)) {
    const next = lastRanked.shift();
    if (next)
      return {
        text: shorten(next.c.text, 330),
        link: { id: next.c.id, title: next.c.title },
      };
    return { text: "That's everything I have on this. Ask me something else!" };
  }

  // One topic word, for example "skills" or "contact": summarise that page
  const sig = words(raw).filter((w) => !STOP.has(w));
  const topicWord = sig.find((w) => TOPIC[w] || TOPIC[stem(w)]);
  if (topicWord && sig.length <= 2) {
    const id = TOPIC[topicWord] || TOPIC[stem(topicWord)];
    const parts = KB.filter((c) => c.id === id && !c.text.startsWith("Skills and interests"));
    if (parts.length) {
      let text = parts.slice(0, 5).map((c) => "\u2022 " + shorten(c.text, 190)).join("\n");
      if (id === "contact")
        text += "\n\u2022 Phone: click \"Show phone number\" on the Contact page.";
      return { text, link: { id, title: parts[0].title } };
    }
  }

  if (/\b(who are you|your name|who is saroj|introduce|about yourself|about you)\b/.test(raw)) {
    const hero = KB.find((c) => c.id === "home" && c.text.startsWith("Agriculture student"));
    if (hero)
      return {
        text: "I'm Saroj Gaire. " + shorten(hero.text.replace(/^[^.]*\.\s*I'm Saroj Gaire\.?\s*/, ""), 300),
        link: { id: "about", title: "About Me" },
      };
  }

  const ranked = rank(raw);
  if (!ranked.length || ranked[0].score < 1.2)
    return {
      text: "I couldn't find that on this website. I can answer questions about Saroj's education, experience, fieldwork, skills, interests and contact details.",
      link: contactLink,
    };

  const best = ranked[0];
  let text = shorten(best.c.text, 330);
  const second = ranked[1];
  if (second && second.score >= best.score * 0.85 && second.c.text !== best.c.text)
    text += "\n\n" + shorten(second.c.text, 200);
  lastRanked = ranked.slice(second ? 2 : 1, 8);
  return { text, link: { id: best.c.id, title: best.c.title } };
}

function sendQuery(text) {
  const clean = text.trim();
  if (!clean) return;
  addMsg(clean, "user");
  setTimeout(() => {
    const r = answer(clean);
    addMsg(r.text, "bot", r.link);
  }, 350);
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendQuery(chatInput.value);
  chatInput.value = "";
});

document.querySelectorAll("#chatQuick button").forEach((b) => {
  b.addEventListener("click", () => sendQuery(b.textContent));
});

// Hidden phone number: shows only after the visitor clicks the button
const showPhone = document.getElementById("showPhone");
if (showPhone) {
  showPhone.addEventListener("click", () => {
    const num = ["+977", "97021", "06744"];
    const a = document.createElement("a");
    a.href = "tel:" + num.join("");
    a.textContent = num[0] + " " + num[1] + num[2];
    showPhone.replaceWith(a);
  });
}
