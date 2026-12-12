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

// Chatbot logic
const chatBtn = document.getElementById("chatBtn");
const chatPanel = document.getElementById("chatPanel");
const chatClose = document.getElementById("chatClose");
const chatLog = document.getElementById("chatLog");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

function toggleChat(force) {
  const isOpen =
    typeof force === "boolean" ? force : !chatPanel.classList.contains("open");
  chatPanel.classList.toggle("open", isOpen);
  chatBtn.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) setTimeout(() => chatInput.focus(), 200);
}
chatBtn.addEventListener("click", () => toggleChat());
chatClose.addEventListener("click", () => toggleChat(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleChat(false);
});

function addMsg(text, who) {
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.textContent = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function replyFor(q) {
  const t = q.toLowerCase();
  if (
    t.includes("edu") ||
    t.includes("afu") ||
    t.includes("study") ||
    t.includes("bsc")
  )
    return "BSc Agriculture at Agriculture and Forestry University (2023 to present), focusing on crop production, soil science, and agricultural economics.";
  if (
    t.includes("exp") ||
    t.includes("work") ||
    t.includes("census") ||
    t.includes("ipm") ||
    t.includes("pmamp")
  )
    return "Experience includes working as an Enumerator for Economic Census 2083 and 6 months in the Cucumber IPM Program under PMAMP.";
  if (
    t.includes("skill") ||
    t.includes("interest") ||
    t.includes("soil") ||
    t.includes("share") ||
    t.includes("agri")
  )
    return "Key areas: Soil health, Agribusiness, Share market analysis, Integrated pest management, and Field data collection.";
  if (
    t.includes("contact") ||
    t.includes("email") ||
    t.includes("cv") ||
    t.includes("linkedin")
  )
    return "Click Contact in the menu to send a message, or click Download CV in the top bar.";
  return "Try asking about Education, Experience, Skills, or Contact—or click any quick button below!";
}

function sendQuery(text) {
  const clean = text.trim();
  if (!clean) return;
  addMsg(clean, "user");
  setTimeout(() => addMsg(replyFor(clean), "bot"), 280);
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendQuery(chatInput.value);
  chatInput.value = "";
});

document.querySelectorAll("#chatQuick button").forEach((b) => {
  b.addEventListener("click", () => sendQuery(b.textContent));
});
