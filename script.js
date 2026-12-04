/* ============================================================
   MONIR — Monirul Islam
   Lightweight interactions: welcome gate, reveals, ripple,
   mindset cycle, data rendering, modals, links.
   No canvas, no WebGL, no heavy loops.
   ============================================================ */
"use strict";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  data: null,
  entered: false,
  quoteIndex: 0,
  quoteTimer: null,
  roleTimer: null,
  toastTimer: null,
  videoIndex: 0,
  lastFocus: null,
  qrTarget: "site",
  qrObjectUrl: null,
};

const QUOTES = [
  "You don’t need a fancy degree or a full-time title to start building. Pure curiosity and consistency can turn any free-time hobby into real power.",
  "Start where you are, use what you have, and learn a little every day. What begins as a simple experiment tonight can become your biggest strength tomorrow.",
  "A true explorer never fears complex systems—they stay curious, break problems down piece by piece, and build something better.",
];

/* ------------------------------------------------------------
   Icons
   ------------------------------------------------------------ */
const socialIcons = {
  whatsapp: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.11-.23-.17-.48-.29Z"/></svg>`,
  tiktok: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.7 2h-3.1v13.1a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6.05.9.14V9.1a6.2 6.2 0 1 0 5.2 6.1V7.6a7.3 7.3 0 0 0 4 1.2V5.7a4.2 4.2 0 0 1-4.1-3.7Z"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8.5V6.8c0-.8.5-1 1-1h2.5V2.2A34 34 0 0 0 14.8 2C12 2 10 3.7 10 6.4v2.1H7v4h3V22h4v-9.5h3.1l.5-4H14Z"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.3-8.3L1 2h6.4l4.4 5.8L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z"/></svg>`,
  email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6 8.5-6"/></svg>`,
};

const brandColors = {
  whatsapp: "#25d366",
  tiktok: "#69c9d0",
  facebook: "#4b8bf5",
  instagram: "#e668a7",
  x: "#e7e9ea",
  email: "#22d3ee",
};

const skillIcons = {
  python: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.9 1.5c-2 0-3.4.3-4.2.8-.7.4-.9 1-.9 1.9v2.4h5v1H5.4c-1 0-1.9.5-2.4 1.6-.6 1.3-.6 3.1 0 4.4.5 1 1.3 1.6 2.3 1.6h1.6v-2.3c0-1.3 1.1-2.4 2.4-2.4h4.3c1 0 1.9-.8 1.9-1.9V4.2c0-1-.8-1.7-1.7-1.9-1.1-.2-2.2-.3-3.5-.3Zm-2.3 1.6a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z"/><path d="M12.1 22.5c2 0 3.4-.3 4.2-.8.7-.4.9-1 .9-1.9v-2.4h-5v-1h6.4c1 0 1.9-.5 2.4-1.6.6-1.3.6-3.1 0-4.4-.5-1-1.3-1.6-2.3-1.6h-1.6v2.3c0 1.3-1.1 2.4-2.4 2.4h-4.3c-1 0-1.9.8-1.9 1.9v3.8c0 1 .8 1.7 1.7 1.9 1.1.2 2.2.3 3.5.3Zm2.3-1.6a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z"/></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 17-5-5 5-5M16 7l5 5-5 5M14 4l-4 16"/></svg>`,
  database: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>`,
  terminal: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="m7 9 3 3-3 3M13 15h4"/></svg>`,
  chip: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/></svg>`,
};

const factIcons = {
  pin: "◈",
  home: "⌂",
  badge: "★",
  code: "⌘",
  bolt: "ϟ",
  gear: "⚙",
  spark: "✦",
};

/* ------------------------------------------------------------
   Utilities
   ------------------------------------------------------------ */
function toast(message) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

function compactNumber(value) {
  const n = Number(value) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

function copyText(text, okMessage = "Copied!") {
  const done = () => toast(okMessage);
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallback());
  } else {
    fallback();
  }
  function fallback() {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      done();
    } catch {
      toast("Copy not available");
    }
  }
}

/* ------------------------------------------------------------
   Theme
   ------------------------------------------------------------ */
const themeLabels = { cyber: "Cyber", emerald: "Matrix", gold: "Royal" };

function applyTheme(theme, persist = true) {
  if (!["cyber", "emerald", "gold"].includes(theme)) theme = "cyber";
  document.documentElement.dataset.theme = theme;
  if (persist) {
    try { localStorage.setItem("monir-theme", theme); } catch { /* ignore */ }
  }
  const label = $("#themeLabel");
  if (label) label.textContent = themeLabels[theme];
  $$("[data-theme-choice]").forEach((btn) => {
    btn.setAttribute("aria-checked", String(btn.dataset.themeChoice === theme));
  });
}

function initTheme() {
  let saved = "cyber";
  try { saved = localStorage.getItem("monir-theme") || "cyber"; } catch { /* ignore */ }
  applyTheme(saved, false);

  const btn = $("#themeBtn");
  const menu = $("#themeMenu");
  const close = () => {
    menu?.classList.remove("open");
    btn?.setAttribute("aria-expanded", "false");
  };
  btn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = menu?.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(Boolean(open)));
  });
  $$("[data-theme-choice]").forEach((choice) => {
    choice.addEventListener("click", () => {
      applyTheme(choice.dataset.themeChoice);
      close();
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".theme-wrap")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

/* ------------------------------------------------------------
   Welcome gate
   ------------------------------------------------------------ */
function enterSite() {
  if (state.entered) return;
  state.entered = true;

  const welcome = $("#welcome");
  const site = $("#site");
  welcome?.classList.add("is-leaving");
  site?.classList.add("is-ready");
  site?.removeAttribute("inert");
  document.body.classList.remove("locked");
  document.body.classList.remove("intro-active");

  setTimeout(() => welcome?.classList.add("is-hidden"), prefersReduced ? 0 : 460);

  animateVisibleCounters();
  startRoles();
  startMindset();
  updateDohaTime();

  setTimeout(() => {
    $$(".reveal, .reveal-scale").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in");
    });
  }, 120);
}

/* ------------------------------------------------------------
   Counters + typing
   ------------------------------------------------------------ */
function animateCounter(el, target, format) {
  const end = Number(target) || 0;
  if (prefersReduced) {
    el.textContent = format === "compact" ? compactNumber(end) : String(end);
    return;
  }
  const duration = 900;
  const started = performance.now();
  const from = 0;
  function frame(now) {
    const progress = Math.min(1, (now - started) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(from + (end - from) * eased);
    el.textContent = format === "compact" ? compactNumber(value) : String(value);
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function animateVisibleCounters() {
  $$(".counter").forEach((el) => {
    animateCounter(el, Number(el.dataset.count) || 0, el.dataset.format);
  });
}

function startRoles() {
  const el = $("#roleTyping");
  if (!el) return;
  const roles = state.data?.profile?.roles?.length
    ? state.data.profile.roles
    : ["Python Developer", "Web & Automation Coder", "Tech & Security Enthusiast", "Content Creator"];

  if (prefersReduced) {
    el.textContent = roles[0];
    return;
  }

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let deleting = true;

  clearTimeout(state.roleTimer);
  const tick = () => {
    const role = roles[roleIndex % roles.length];
    if (deleting) {
      charIndex -= 1;
      el.textContent = role.slice(0, Math.max(0, charIndex));
      if (charIndex <= 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        state.roleTimer = setTimeout(tick, 320);
        return;
      }
      state.roleTimer = setTimeout(tick, 26);
    } else {
      const next = roles[roleIndex % roles.length];
      charIndex += 1;
      el.textContent = next.slice(0, charIndex);
      if (charIndex >= next.length) {
        deleting = true;
        state.roleTimer = setTimeout(tick, 1600);
        return;
      }
      state.roleTimer = setTimeout(tick, 42);
    }
  };
  state.roleTimer = setTimeout(tick, 1800);
}

/* ------------------------------------------------------------
   Mindset quotes
   ------------------------------------------------------------ */
function renderQuote(index, animate = true) {
  const quote = $("#mindsetQuote");
  const count = $("#mindsetCount");
  if (!quote) return;
  state.quoteIndex = (index + QUOTES.length) % QUOTES.length;

  const swap = () => {
    quote.textContent = QUOTES[state.quoteIndex];
    if (count) count.textContent = `0${state.quoteIndex + 1} / 0${QUOTES.length}`;
    $$("#mindsetDots button").forEach((dot, i) => {
      const active = i === state.quoteIndex;
      dot.classList.toggle("active", active);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    if (!prefersReduced && animate) {
      quote.classList.remove("is-out");
      quote.classList.add("is-in");
    }
  };

  if (!prefersReduced && animate) {
    quote.classList.add("is-out");
    quote.classList.remove("is-in");
    setTimeout(swap, 260);
  } else {
    swap();
  }
}

function startMindset() {
  clearInterval(state.quoteTimer);
  if (prefersReduced) return;
  state.quoteTimer = setInterval(() => {
    if (document.hidden) return;
    renderQuote(state.quoteIndex + 1);
  }, 7000);
}

function initMindset() {
  const dots = $("#mindsetDots");
  if (dots && !dots.children.length) {
    dots.innerHTML = QUOTES.map((_, i) =>
      `<button type="button" data-quote="${i}" aria-label="Quote ${i + 1}"></button>`
    ).join("");
  }
  renderQuote(0, false);

  $("#nextQuote")?.addEventListener("click", () => {
    renderQuote(state.quoteIndex + 1);
    startMindset();
  });
  dots?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-quote]");
    if (!btn) return;
    renderQuote(Number(btn.dataset.quote));
    startMindset();
  });
}

/* ------------------------------------------------------------
   Rendering
   ------------------------------------------------------------ */
function renderProfile(data) {
  const site = data.site || {};
  const profile = data.profile || {};
  const contact = data.contact || {};
  const wa = contact.whatsapp;

  $$("[data-full-name]").forEach((el) => { el.textContent = site.fullName || "Monirul Islam"; });
  $$("[data-codename]").forEach((el) => { el.textContent = (site.codename || "MONIR").toUpperCase(); });
  $$("[data-phone-text]").forEach((el) => { el.textContent = contact.phoneDisplay || "+974 31241746"; });
  $$("[data-email-text]").forEach((el) => { el.textContent = contact.email || "md3363010@gmail.com"; });

  if (wa) {
    $$("[data-wa-link]").forEach((a) => { a.href = wa; });
  }
  if (profile.url) {
    $$("[data-tiktok-link]").forEach((a) => { a.href = profile.url; });
  }
  if (contact.email) {
    $$("[data-email-link]").forEach((a) => { a.href = `mailto:${contact.email}`; });
  }

  if ($("#heroIntro")) $("#heroIntro").textContent = site.intro || "";
  if ($("#aboutLead")) {
    $("#aboutLead").textContent = site.aboutLead ||
      `I'm Monir — known as ${site.fullName || "Monirul Islam"} — based in ${site.location || "Al Sadd, Doha"}, with roots in ${site.hometown || "Kishoreganj"}, Bangladesh.`;
  }
  if ($("#aboutBio")) $("#aboutBio").textContent = site.aboutBio || site.intro || "";
  if ($("#availabilityText")) $("#availabilityText").textContent = site.availability || "Hobby mode · open to collabs";
  if ($("#year")) $("#year").textContent = String(site.year || new Date().getFullYear());
  if ($("#heroAvatar") && profile.avatar) $("#heroAvatar").src = profile.avatar;
  if ($("#tiktokAvatar") && profile.avatar) $("#tiktokAvatar").src = profile.avatar;
  if ($("#tiktokName")) $("#tiktokName").textContent = (site.codename || "MONIR").toUpperCase();
  if ($("#tiktokBio")) $("#tiktokBio").textContent = profile.bio || "";
  if ($("#tiktokHandle")) $("#tiktokHandle").textContent = `@${profile.username || "monirul_islam_monir_1"}`;
  if ($("#feedHandleText")) $("#feedHandleText").textContent = `@${profile.username || "monirul_islam_monir_1"}`;
  if ($("#videoHandle")) $("#videoHandle").textContent = `@${profile.username || "monirul_islam_monir_1"}`;

  const sync = $("#syncBadge");
  if (sync) {
    const live = data.meta?.source === "live";
    sync.classList.toggle("fallback", !live);
    const label = $("span", sync);
    if (label) label.textContent = live ? "LIVE SYNC" : "CACHED DATA";
    sync.title = live
      ? "Profile stats loaded from TikTok"
      : `Showing saved data — ${data.meta?.reason || "live sync unavailable"}`;
  }

  $$(".counter").forEach((el) => {
    const key = el.dataset.stat;
    const value = Number(profile.stats?.[key] ?? el.dataset.count ?? 0);
    el.dataset.count = String(value);
    if (state.entered) animateCounter(el, value, el.dataset.format);
  });

  const heroSocials = $("#heroSocials");
  if (heroSocials) {
    heroSocials.innerHTML = (data.socials || []).slice(0, 5).map((s) => {
      const icon = socialIcons[s.brand] || socialIcons.email;
      const external = !String(s.url || "").startsWith("mailto:");
      return `<a href="${esc(s.url || "#")}" ${external ? 'target="_blank" rel="noopener"' : ""} aria-label="${esc(s.label)}">${icon}</a>`;
    }).join("");
  }
}

function renderFacts(data) {
  const el = $("#factsGrid");
  if (!el) return;
  el.innerHTML = (data.facts || []).map((f) => `
    <article class="fact-card reveal">
      <span class="fact-ico" aria-hidden="true">${factIcons[f.icon] || "✦"}</span>
      <span><small>${esc(f.label)}</small><strong>${esc(f.value)}</strong></span>
    </article>`).join("");
}

function renderHighlights(data) {
  const el = $("#highlightGrid");
  if (!el) return;
  el.innerHTML = (data.highlights || []).map((h) => `
    <article class="highlight-card reveal">
      <span class="highlight-ico" aria-hidden="true">${factIcons[h.icon] || "✦"}</span>
      <h4>${esc(h.title)}</h4>
      <p>${esc(h.text)}</p>
    </article>`).join("");
}

function renderSkills(data) {
  const el = $("#skillsGrid");
  if (!el) return;
  const skills = data.skills || [];
  el.innerHTML = skills.map((s, i) => {
    const level = Math.max(0, Math.min(100, Number(s.level) || 0));
    return `
    <article class="skill-card reveal-scale" style="--d:${i * 0.06}s">
      <div class="skill-top">
        <span class="skill-ico" aria-hidden="true">${skillIcons[s.icon] || esc((s.short || "M").slice(0, 2))}</span>
        <span class="skill-rank mono">0${i + 1} / ${String(skills.length).padStart(2, "0")}</span>
      </div>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.desc)}</p>
      <div class="skill-tags">${(s.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <div class="progress-head"><small>Proficiency</small><strong>${level}%</strong></div>
      <div class="progress-track"><div class="progress-fill" style="--level:${level / 100};--d:${i * 0.1}s"></div></div>
      <div class="skill-terminal"><span class="t-prompt">$</span><code>${esc(s.terminal || "")}</code></div>
    </article>`;
  }).join("");
}

function renderVideos(data) {
  const el = $("#videoGrid");
  if (!el) return;
  const videos = data.videos || [];
  el.innerHTML = videos.map((v, i) => `
    <button class="video-card reveal-scale" type="button" data-video-index="${i}" style="--d:${Math.min(i, 8) * 0.04}s" aria-label="Preview video: ${esc(String(v.desc || "TikTok video").slice(0, 60))}">
      <img src="${esc(v.cover || v.coverRemote || "media/cover-1.jpg")}" alt="" loading="${i < 5 ? "eager" : "lazy"}" data-fallback="media/avatar.jpg" />
      <span class="video-shade"></span>
      <span class="video-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
      <span class="video-meta"><span class="video-caption">${esc(v.desc || "Untitled video")}</span><span class="video-views">▶ ${compactNumber(v.playCount || 0)}</span></span>
    </button>`).join("");

  $$(".video-card img", el).forEach((img) => {
    img.addEventListener("error", () => {
      if (img.dataset.fallback && !img.src.endsWith(img.dataset.fallback)) img.src = img.dataset.fallback;
    });
  });
  $$(".video-card", el).forEach((card) => {
    card.addEventListener("click", () => openVideo(Number(card.dataset.videoIndex)));
  });

  const note = $("#gridNote");
  if (note) {
    note.innerHTML = data.meta?.source === "live"
      ? "Live from TikTok · tap any video for a quick preview · <code>data.json</code> is the editable fallback."
      : "Showing saved videos from <code>data.json</code> · tap any video for a quick preview.";
  }
}

function renderSocials(data) {
  const el = $("#socialGrid");
  if (!el) return;
  el.innerHTML = (data.socials || []).map((s, i) => `
    <a class="social-card reveal-scale ${s.primary ? "primary" : ""}" href="${esc(s.url || "#")}"
       target="${String(s.url || "").startsWith("mailto:") ? "_self" : "_blank"}" rel="noopener"
       style="--brand-color:${esc(brandColors[s.brand] || "#22d3ee")};--d:${i * 0.05}s">
      <div class="social-top">
        <span class="social-ico" aria-hidden="true">${socialIcons[s.brand] || socialIcons.email}</span>
        <span class="social-arrow" aria-hidden="true">↗</span>
      </div>
      <div>
        <div class="social-label">${esc(s.label)}</div>
        <div class="social-handle">${esc(s.handle)}</div>
        ${s.primary ? '<span class="social-tag">INSTANT CHAT</span>' : ""}
      </div>
    </a>`).join("");
}

function renderAll(data) {
  state.data = data;
  renderProfile(data);
  renderFacts(data);
  renderHighlights(data);
  renderSkills(data);
  renderVideos(data);
  renderSocials(data);
  observeReveals();
}

/* ------------------------------------------------------------
   Data
   ------------------------------------------------------------ */
async function loadData() {
  try {
    const res = await fetch("/api/profile", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    renderAll(data);
  } catch (err) {
    console.warn("[data] API unavailable, using saved data:", err.message);
    try {
      const res = await fetch("/data.json", { cache: "no-store" });
      const local = await res.json();
      local.meta = { source: "fallback", reason: "API unavailable" };
      renderAll(local);
      toast("Showing saved data");
    } catch {
      toast("Could not load portfolio data");
    }
  }
}

/* ------------------------------------------------------------
   Scroll reveals
   ------------------------------------------------------------ */
function observeReveals() {
  const targets = $$(".reveal:not(.in), .reveal-scale:not(.in)");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("in"));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  targets.forEach((el) => io.observe(el));
}

/* ------------------------------------------------------------
   Modals
   ------------------------------------------------------------ */
function lockBody() {
  document.body.classList.toggle("modal-open", Boolean($(".modal.open")));
}

function openModal(modal) {
  if (!modal) return;
  state.lastFocus = document.activeElement;
  modal.removeAttribute("inert");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  lockBody();
  setTimeout(() => $("button, a", modal)?.focus(), 60);
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  modal.setAttribute("inert", "");
  lockBody();
  if (state.lastFocus?.isConnected) state.lastFocus.focus();
}

function openVideo(index) {
  const videos = state.data?.videos || [];
  if (!videos.length) return;
  state.videoIndex = (index + videos.length) % videos.length;
  const video = videos[state.videoIndex];
  const modal = $("#videoModal");
  if (!modal) return;

  if ($("#videoPoster")) $("#videoPoster").src = video.cover || video.coverRemote || "media/avatar.jpg";
  if ($("#videoTitle")) $("#videoTitle").textContent = video.desc || "TikTok video";
  if ($("#videoViews")) $("#videoViews").textContent = `${compactNumber(video.playCount || 0)} views`;
  if ($("#videoCount")) $("#videoCount").textContent = `${state.videoIndex + 1} / ${videos.length}`;
  if ($("#videoLink")) $("#videoLink").href = video.url || "#";
  if ($("#videoFallback")) $("#videoFallback").href = video.url || "#";

  const frame = $("#videoFrame");
  const loader = $("#videoLoader");
  if (frame) {
    frame.classList.remove("loaded");
    loader?.classList.remove("hidden");
    clearTimeout(state.videoLoaderTimer);
    state.videoLoaderTimer = setTimeout(() => loader?.classList.add("hidden"), 7000);
    frame.onload = () => {
      frame.classList.add("loaded");
      loader?.classList.add("hidden");
      clearTimeout(state.videoLoaderTimer);
    };
    frame.src = video.id
      ? `https://www.tiktok.com/embed/v2/${encodeURIComponent(video.id)}?lang=en`
      : "about:blank";
  }
  openModal(modal);
}

function closeVideo() {
  const frame = $("#videoFrame");
  if (frame) {
    frame.src = "about:blank";
    frame.classList.remove("loaded");
  }
  clearTimeout(state.videoLoaderTimer);
  $("#videoLoader")?.classList.add("hidden");
  closeModal($("#videoModal"));
}

async function loadQr(target) {
  state.qrTarget = target;
  const img = $("#qrImage");
  const loader = $("#qrLoader");
  const urlEl = $("#qrUrl");
  const openBtn = $("#qrOpenBtn");
  const raw = target === "whatsapp"
    ? state.data?.contact?.whatsapp
    : state.data?.site?.url || location.origin;

  if (urlEl) urlEl.textContent = raw || "";
  if (openBtn) openBtn.href = raw || "#";
  loader?.classList.remove("hidden");

  try {
    const res = await fetch(`/api/qr?target=${encodeURIComponent(target)}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    if (img) {
      if (state.qrObjectUrl) URL.revokeObjectURL(state.qrObjectUrl);
      state.qrObjectUrl = URL.createObjectURL(blob);
      img.src = state.qrObjectUrl;
      loader?.classList.add("hidden");
    }
  } catch {
    toast("Could not generate QR code");
    loader?.classList.add("hidden");
  }
}

/* ------------------------------------------------------------
   Ripple + press feedback
   ------------------------------------------------------------ */
function initRipple() {
  if (prefersReduced) return;
  const selector = "button, .btn, .social-card, .video-card, .contact-row, .contact-chip, .profile-cta, .profile-socials a, .nav-links a, .brand, .text-link, .tc-handle, .footer-links a, .media-note a, .footer-btn, .back-top, .quick-chips button, .mindset-dots button, a[href]";
  document.addEventListener("pointerdown", (e) => {
    const host = e.target.closest(selector);
    if (!host || host.disabled) return;
    const rect = host.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    host.classList.add("ripple-host");
    host.appendChild(ripple);
    ripple.addEventListener("animationend", () => {
      ripple.remove();
      if (!host.querySelector(".ripple")) host.classList.remove("ripple-host");
    });
  }, { passive: true });
}

/* ------------------------------------------------------------
   Navigation
   ------------------------------------------------------------ */
function initNav() {
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  const close = () => {
    links?.classList.remove("open");
    toggle?.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  };
  toggle?.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = links?.classList.toggle("open");
    toggle.classList.toggle("open", Boolean(open));
    toggle.setAttribute("aria-expanded", String(Boolean(open)));
  });
  links?.addEventListener("click", (e) => {
    if (e.target.closest("a")) close();
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav")) close();
  });

  if (!("IntersectionObserver" in window)) return;
  const sectionLinks = new Map();
  $$('.nav-links a[href^="#"]').forEach((a) => {
    const id = a.getAttribute("href").slice(1);
    if (id) sectionLinks.set(id, a);
  });
  if (!sectionLinks.size) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const link = sectionLinks.get(entry.target.id);
      if (!link) return;
      sectionLinks.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
    });
  }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
  sectionLinks.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) io.observe(section);
  });
}

/* ------------------------------------------------------------
   Contact / QR
   ------------------------------------------------------------ */
function initContact() {
  const form = $("#waForm");
  const nameInput = $("#waName");
  const msgInput = $("#waMessage");
  const count = $("#waCount");

  const updateCount = () => {
    if (count && msgInput) count.textContent = `${msgInput.value.length} / 800`;
  };
  msgInput?.addEventListener("input", updateCount);
  updateCount();

  $$(".quick-chips button").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (!msgInput) return;
      msgInput.value = chip.dataset.fill || "";
      msgInput.focus();
      updateCount();
    });
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameInput?.value.trim() || "";
    const msg = msgInput?.value.trim() || "";
    nameInput?.closest(".field")?.classList.toggle("invalid", !name);
    msgInput?.closest(".field")?.classList.toggle("invalid", !msg);
    if (!name || !msg) {
      toast("Add your name and a message");
      (!name ? nameInput : msgInput)?.focus();
      return;
    }
    let url;
    try {
      url = new URL(state.data?.contact?.whatsapp || "https://wa.me/97431241746");
      url.searchParams.set("text", `Assalamu Alaikum Monir! This is ${name}.\n\n${msg}`);
    } catch {
      url = new URL("https://wa.me/97431241746");
      url.searchParams.set("text", `Assalamu Alaikum Monir! This is ${name}.\n\n${msg}`);
    }
    window.open(url.href, "_blank", "noopener");
    toast("Opening WhatsApp…");
  });

  $("#copyLinkBtn")?.addEventListener("click", () => {
    copyText(state.data?.site?.url || location.href, "Link copied!");
  });

  $("#copyBtn")?.addEventListener("click", () => {
    copyText(state.data?.profile?.url || "https://www.tiktok.com/@monirul_islam_monir_1", "TikTok link copied!");
  });

  $("#showQrBtn")?.addEventListener("click", () => {
    openModal($("#qrModal"));
    loadQr("site");
  });
  $("#qrCopyBtn")?.addEventListener("click", () => {
    copyText($("#qrUrl")?.textContent || location.href, "Link copied!");
  });
  $$(".qr-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.qrTarget = btn.dataset.qrTarget;
      $$(".qr-tabs button").forEach((x) => {
        const active = x === btn;
        x.classList.toggle("active", active);
        x.setAttribute("aria-selected", String(active));
      });
      loadQr(state.qrTarget);
    });
  });
}

/* ------------------------------------------------------------
   Modal wiring
   ------------------------------------------------------------ */
function initModals() {
  $$("[data-close]").forEach((el) => {
    el.addEventListener("click", () => {
      const modal = el.closest(".modal");
      if (modal?.id === "videoModal") closeVideo();
      else closeModal(modal);
    });
  });

  $("#prevVideo")?.addEventListener("click", () => openVideo(state.videoIndex - 1));
  $("#nextVideo")?.addEventListener("click", () => openVideo(state.videoIndex + 1));

  document.addEventListener("keydown", (e) => {
    const videoOpen = $("#videoModal")?.classList.contains("open");
    if (e.key === "Escape") {
      $$(".modal.open").forEach((modal) => {
        if (modal.id === "videoModal") closeVideo();
        else closeModal(modal);
      });
    }
    if (videoOpen && e.key === "ArrowLeft") openVideo(state.videoIndex - 1);
    if (videoOpen && e.key === "ArrowRight") openVideo(state.videoIndex + 1);
  });

  // Swipe between videos on touch devices
  let startX = 0;
  const media = $(".video-media");
  media?.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });
  media?.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 60) openVideo(state.videoIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });
}

/* ------------------------------------------------------------
   Clock + footer
   ------------------------------------------------------------ */
function updateDohaTime() {
  const el = $("#dohaTime");
  if (!el) return;
  try {
    el.textContent = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Qatar",
    }).format(new Date());
  } catch {
    el.textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }
}

/* ------------------------------------------------------------
   Boot
   ------------------------------------------------------------ */
function boot() {
  initTheme();
  initNav();
  initMindset();
  initContact();
  initModals();
  initRipple();

  $("#enterBtn")?.addEventListener("click", enterSite);
  $("#replayWelcome")?.addEventListener("click", () => {
    state.entered = false;
    const welcome = $("#welcome");
    const site = $("#site");
    welcome?.classList.remove("is-hidden", "is-leaving");
    site?.classList.remove("is-ready");
    site?.setAttribute("inert", "");
    document.body.classList.add("locked");
    window.scrollTo({ top: 0, behavior: "auto" });
    setTimeout(() => $("#enterBtn")?.focus(), 60);
  });

  // Update the year on static markup too
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
  updateDohaTime();
  setInterval(updateDohaTime, 60_000);

  loadData();
  observeReveals();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
