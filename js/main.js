/* =====================================================================
   PAYMENT SETTINGS: paste real links here
   ---------------------------------------------------------------------
   Everything payment-related lives in this one block.
   - Stripe: paste each item's Stripe Payment Link (https://buy.stripe.com/...)
   - PayPal: your paypal.me username only (no URL), e.g. "ballbuddy"
   - Zelle: the email or phone number your Zelle is registered to
   While a value still looks like "[SOMETHING]", that option opens an
   email to the contact address instead, so no button is ever broken.
   ===================================================================== */
const PAYMENT_SETTINGS = {
  stripe: {
    "single-guide":  "[STRIPE LINK]", // Single Skill Guide ($19)
    "skills-bundle": "[STRIPE LINK]", // Complete Skills Bundle ($49)
    "session-1":     "[STRIPE LINK]", // 1-on-1 Single Session ($75)
    "session-4":     "[STRIPE LINK]", // 1-on-1 4-Session Package ($280)
    "session-8":     "[STRIPE LINK]", // 1-on-1 8-Session Package ($520)
    "plan-4":        "[STRIPE LINK]", // Custom 4-Week Plan ($99)
    "plan-8":        "[STRIPE LINK]", // Custom 8-Week Plan ($179)
    "custom":        "[STRIPE LINK]"  // Custom amount ("Pay Ball Buddy" section)
  },
  paypalUsername: "[PAYPAL_USERNAME]",
  zelle: "[ZELLE]",
  zelleName: "Ball Buddy LLC",
  email: "ballbuddyllc@gmail.com"
};

/* Items shown in the payment popup (name + price). */
const ITEMS = {
  "single-guide":  { name: "Single Skill Guide", price: 19 },
  "skills-bundle": { name: "Complete Skills Bundle", price: 49 },
  "session-1":     { name: "1-on-1 Single Session", price: 75 },
  "session-4":     { name: "1-on-1 4-Session Package", price: 280 },
  "session-8":     { name: "1-on-1 8-Session Package", price: 520 },
  "plan-4":        { name: "Custom 4-Week Training Plan", price: 99 },
  "plan-8":        { name: "Custom 8-Week Training Plan", price: 179 },
  "custom":        { name: "Animation, custom project or quote", price: null }
};

/* ===================================================================== */

document.documentElement.classList.add("js");
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isPlaceholder = (v) => !v || /^\s*\[.*\]\s*$/.test(v);
const money = (n) => "$" + n.toLocaleString("en-US");

function orderMailto(item) {
  const label = item.price != null ? `${item.name} (${money(item.price)})` : item.name;
  const subject = `Ball Buddy payment: ${label}`;
  const body = `Hi Ball Buddy,\n\nI'd like to pay for: ${label}.\nPlease send me a payment link.\n\nThanks!`;
  return `mailto:${PAYMENT_SETTINGS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
function stripeHref(key) {
  const link = PAYMENT_SETTINGS.stripe[key];
  return isPlaceholder(link) ? null : link;
}
function paypalHref(item) {
  const u = PAYMENT_SETTINGS.paypalUsername;
  if (isPlaceholder(u)) return null;
  return `https://paypal.me/${encodeURIComponent(u)}` + (item.price != null ? `/${item.price}` : "");
}
/* Point a link at a real URL (new tab) or at the email fallback (same tab). */
function setLink(a, url, item) {
  if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
  else { a.href = orderMailto(item); a.removeAttribute("target"); }
}

/* ---------- Header: shadow on scroll + mobile menu ---------- */
function initNav() {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  const hero = document.querySelector(".hero");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 4);
    /* transparent menu while it sits over the full-screen hero, solid white after */
    if (hero) header.classList.toggle("is-over-hero", hero.getBoundingClientRect().bottom > header.offsetHeight);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  if (!toggle || !links) return;
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    links.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav")) setOpen(false); });
}

/* ---------- Placeholder art for missing images ---------- */
function buddySVG(color, label) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 120 180");
  svg.setAttribute("class", "ph-buddy");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label || "Ball Buddy character");
  const dark = color.toLowerCase() === "#ffffff" ? "#16394A" : "#ffffff";
  svg.innerHTML =
    `<ellipse cx="60" cy="172" rx="34" ry="6" fill="rgba(22,57,74,.15)"/>` +
    `<rect x="40" y="128" width="14" height="40" rx="7" fill="#C98A5E"/><rect x="66" y="128" width="14" height="40" rx="7" fill="#C98A5E"/>` +
    `<rect x="34" y="160" width="24" height="12" rx="6" fill="${color}" stroke="#16394A" stroke-width="2"/><rect x="62" y="160" width="24" height="12" rx="6" fill="${color}" stroke="#16394A" stroke-width="2"/>` +
    `<path d="M30 82q30-16 60 0l4 52H26z" fill="${color}" stroke="#16394A" stroke-width="2.5"/>` +
    `<text x="60" y="118" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="26" fill="${dark}" stroke="#16394A" stroke-width="${dark === "#ffffff" ? 0 : .5}">1</text>` +
    `<circle cx="60" cy="50" r="30" fill="#D9A27A" stroke="#16394A" stroke-width="2.5"/>` +
    `<path d="M30 46q2-28 30-28t30 28q-8-10-30-12-22 2-30 12z" fill="#3B2A20"/>` +
    `<circle cx="50" cy="54" r="3.5" fill="#16394A"/><circle cx="70" cy="54" r="3.5" fill="#16394A"/>` +
    `<path d="M50 66q10 8 20 0" fill="none" stroke="#16394A" stroke-width="2.5" stroke-linecap="round"/>`;
  return svg;
}
function initImageFallbacks() {
  document.querySelectorAll("img[data-buddy]").forEach((img) => {
    const swap = () => img.replaceWith(buddySVG(img.dataset.buddy, img.alt));
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) swap();
    else img.addEventListener("error", swap, { once: true });
  });
}

/* ---------- Fade-up on scroll ---------- */
function initReveal() {
  const els = document.querySelectorAll(".reveal");
  if (REDUCED || !("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("is-visible")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach((el) => io.observe(el));
}

/* ---------- Lazy, autoplaying loop videos (play only while visible) ---------- */
function initLazyVideos() {
  const vids = document.querySelectorAll("video[data-lazy]");
  const load = (v) => {
    if (v.dataset.loaded) return;
    v.dataset.loaded = "1";
    v.src = v.dataset.src;
    if (v.dataset.start) v.addEventListener("loadedmetadata", () => { v.currentTime = parseFloat(v.dataset.start) || 0; }, { once: true });
  };
  if (!("IntersectionObserver" in window)) { vids.forEach((v) => { load(v); if (v.dataset.lazy === "loop" && !REDUCED) v.play().catch(() => {}); }); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        load(v);
        if (v.dataset.lazy === "loop" && !REDUCED) v.play().catch(() => {});
      } else if (v.dataset.lazy === "loop") v.pause();
    });
  }, { rootMargin: "250px 0px" });
  vids.forEach((v) => io.observe(v));

  /* data-lazy="visible": load when close, but play ONLY while actually on screen
     and pause as soon as it scrolls out of view (used by the Animation Services clips) */
  const onScreen = new IntersectionObserver((entries) => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) { load(v); if (!REDUCED) v.play().catch(() => {}); }
      else v.pause();
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('video[data-lazy="visible"]').forEach((v) => {
    v.autoplay = false;                /* playback is started by the observer instead */
    onScreen.observe(v);
  });
}

/* ---------- Featured video: big play button, then native controls ---------- */
function initFeatured() {
  const wrap = document.querySelector(".feature-frame");
  if (!wrap) return;
  const v = wrap.querySelector("video");
  const btn = wrap.querySelector(".play-big");
  btn.addEventListener("click", () => {
    if (!v.dataset.loaded) { v.dataset.loaded = "1"; v.src = v.dataset.src; }
    v.controls = true;
    v.muted = false;
    wrap.classList.add("is-playing");
    v.play().catch(() => {});
  });
  v.addEventListener("ended", () => { wrap.classList.remove("is-playing"); v.controls = false; });
}

/* =====================================================================
   HERO: scroll-controlled image sequence on <canvas>
   ===================================================================== */
function initHero() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const canvas = hero.querySelector("canvas");
  const sticky = hero.querySelector(".hero-sticky");
  const video = hero.querySelector(".hero-media video");
  const ctx = canvas && canvas.getContext("2d");
  const N = parseInt(hero.dataset.frames, 10) || 88;
  const CTA_AT = Math.floor((N - 1) * 0.75);
  const frames = new Array(N);
  let current = 0, target = 0, rafId = 0, isStatic = false, failed = 0, lastDrawn = -1, lastFocus = -1;

  /* FOLLOW THE SHOT: the crop sits 55% from the top during the drive, then glides up
     to the hoop while Leo shoots (frames 60 to 76) so wide screens see the ball go in.
     (On phones the whole frame height already fits, so this has no visible effect there.) */
  const FOCUS_DRIVE = 0.55, FOCUS_HOOP = 0.14, PAN_FROM = 60, PAN_TO = 76;
  function focusAt(f) {
    const t = Math.min(1, Math.max(0, (f - PAN_FROM) / (PAN_TO - PAN_FROM)));
    const e = t * t * (3 - 2 * t);               /* smoothstep: eases in and out */
    return FOCUS_DRIVE + (FOCUS_HOOP - FOCUS_DRIVE) * e;
  }

  function goStatic() {
    if (isStatic) return;
    isStatic = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    hero.classList.remove("is-scrolly");
    hero.classList.add("is-static", "ctas-in");
    if (video) {
      video.src = video.dataset.src;
      video.autoplay = true;
      video.play().catch(() => {});
    }
  }
  if (REDUCED || !ctx) { goStatic(); return; }

  /* canvas sizing (crisp on retina, capped for speed) */
  function onResize() {
    const r = canvas.getBoundingClientRect();
    const dpr = 1;   /* frames are 540px wide, so a full-screen canvas never needs retina resolution */
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; lastDrawn = -1; }
    target = progressFrame();
    draw(Math.round(current), true);
  }

  /* draw a frame "cover" style (no empty bars), cropped at the current focus
     (see FOLLOW THE SHOT); falls back to the nearest loaded frame */
  function draw(i, force) {
    const focus = focusAt(current);
    let img = frames[i];
    if (!img) {
      for (let d = 1; d < N && !img; d++) img = frames[i - d] || frames[i + d];
      if (!img) return;
    }
    if (!force && img === frames[lastDrawn] && Math.abs(focus - lastFocus) < 0.0005) return;
    lastDrawn = frames.indexOf(img);
    lastFocus = focus;
    const cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (cw - w) * 0.5, (ch - h) * focus, w, h);
  }

  function progressFrame() {
    const r = hero.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(sticky).top) || 0;
    const dist = r.height - sticky.offsetHeight;
    const p = dist > 0 ? Math.min(1, Math.max(0, (top - r.top) / dist)) : 0;
    return p * (N - 1);
  }

  function setCtas() { hero.classList.toggle("ctas-in", Math.round(current) >= CTA_AT); }

  /* ease current frame toward target every animation frame */
  function tick() {
    const diff = target - current;
    if (Math.abs(diff) < 0.05) current = target;
    else current += diff * 0.2;
    draw(Math.round(current));
    setCtas();
    rafId = current !== target ? requestAnimationFrame(tick) : 0;
  }
  function onScroll() {
    target = progressFrame();
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  /* preload every frame right away; frame 1 first */
  const src = (i) => `/assets/hero-frames/frame_${String(i + 1).padStart(3, "0")}.webp`;
  for (let i = 0; i < N; i++) {
    const img = new Image();
    img.decoding = "async";
    if (i === 0) img.fetchPriority = "high";
    img.onload = () => {
      frames[i] = img;
      if (i === 0 || Math.abs(i - Math.round(current)) < 3) draw(Math.round(current), true);
    };
    img.onerror = () => { failed++; if (i === 0 || failed > 4) goStatic(); };
    img.src = src(i);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  onResize();
  current = target;            /* if the page opens mid-scroll (e.g. /#about), start there */
  setCtas();
}

/* =====================================================================
   PAYMENT POPUP
   ===================================================================== */
function initPayments() {
  const dlg = document.getElementById("pay-dialog");

  /* "Pay Ball Buddy" section buttons */
  const custom = ITEMS.custom;
  document.querySelectorAll("[data-pay-direct='stripe']").forEach((a) => setLink(a, stripeHref("custom"), custom));
  document.querySelectorAll("[data-pay-direct='paypal']").forEach((a) => setLink(a, paypalHref(custom), custom));

  if (!dlg || typeof dlg.showModal !== "function") {
    /* very old browsers: fall back to email */
    document.querySelectorAll("[data-pay-item], [data-pay-zelle]").forEach((b) =>
      b.addEventListener("click", () => { location.href = orderMailto(ITEMS[b.dataset.payItem] || custom); }));
    return;
  }

  const nameEl = dlg.querySelector(".pay-item-name");
  const priceEl = dlg.querySelector(".pay-item-price");
  const stripeA = dlg.querySelector("[data-pay='stripe']");
  const paypalA = dlg.querySelector("[data-pay='paypal']");
  const zelleBtn = dlg.querySelector("[data-pay='zelle']");
  const zellePanel = dlg.querySelector(".zelle-panel");
  const zelleText = dlg.querySelector(".zelle-text");
  const zelleId = dlg.querySelector(".zelle-id");
  const copyBtn = dlg.querySelector(".copy-btn");

  zelleId.textContent = PAYMENT_SETTINGS.zelle;

  function setZelle(open) {
    zellePanel.hidden = !open;
    zelleBtn.setAttribute("aria-expanded", String(open));
  }

  function open(key, showZelle) {
    const item = ITEMS[key] || custom;
    nameEl.textContent = item.name;
    priceEl.textContent = item.price != null ? money(item.price) : "Your quote";
    setLink(stripeA, stripeHref(ITEMS[key] ? key : "custom"), item);
    setLink(paypalA, paypalHref(item), item);
    const amount = item.price != null ? `<strong>${money(item.price)}</strong>` : "your quoted amount";
    const memo = item.price != null ? `Put "${item.name}" in the memo.` : "Put what you're paying for in the memo.";
    zelleText.innerHTML = `Send ${amount} via Zelle to <strong></strong> (name: ${PAYMENT_SETTINGS.zelleName}). ${memo}`;
    zelleText.querySelector("strong:last-of-type").textContent = PAYMENT_SETTINGS.zelle;
    copyBtn.textContent = "Copy";
    setZelle(!!showZelle);
    dlg.showModal();
  }

  document.querySelectorAll("[data-pay-item]").forEach((b) => b.addEventListener("click", () => open(b.dataset.payItem)));
  document.querySelectorAll("[data-pay-zelle]").forEach((b) => b.addEventListener("click", () => open("custom", true)));

  zelleBtn.addEventListener("click", () => setZelle(zellePanel.hidden));
  dlg.querySelector(".pay-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });   /* tap outside */

  copyBtn.addEventListener("click", async () => {
    const value = PAYMENT_SETTINGS.zelle;
    try { await navigator.clipboard.writeText(value); }
    catch {
      const t = document.createElement("textarea");
      t.value = value; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      dlg.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
    }
    copyBtn.textContent = "Copied!";
    setTimeout(() => { copyBtn.textContent = "Copy"; }, 2000);
  });
}

/* ---------- Council: bounce once when a buddy is tapped (touch) ---------- */
function initCouncilTap() {
  if (REDUCED) return;
  let lastPointer = "mouse";
  document.querySelectorAll(".council .buddy").forEach((b) => {
    b.addEventListener("pointerdown", (e) => { lastPointer = e.pointerType; });
    b.addEventListener("click", () => {
      if (lastPointer === "mouse") return;            /* mouse users get the hover bounce */
      b.classList.remove("is-bouncing");
      void b.offsetWidth;                              /* restart the animation on repeat taps */
      b.classList.add("is-bouncing");
    });
    b.addEventListener("animationend", (e) => { if (e.animationName === "buddy-bounce") b.classList.remove("is-bouncing"); });
  });
}

/* ---------- Boot ---------- */
initNav();
initImageFallbacks();
initHero();
initReveal();
initLazyVideos();
initFeatured();
initPayments();
initCouncilTap();
