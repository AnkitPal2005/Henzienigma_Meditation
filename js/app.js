/* =========================================================
   Henzienigma — site interactions
   Intro video + chakras · menu (home) · page transitions ·
   About page · FAQ · booking form · breathing exercise · sound
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);


/* =========================================================
   BACKGROUND SOUND — assets/audio/meditation-tone.mp3
   Two players hand over with a long crossfade near the end of the
   track, so the ~20s tone loops forever with no gap or click.
   (Plain <audio> volume, so it also works when opened from file://)
   ========================================================= */
const sound = (() => {
  const SRC = "assets/audio/meditation-tone.mp3", XFADE = 3, VOL = 0.65;
  const players = [0, 1].map(() => { const a = new Audio(SRC); a.preload = "auto"; a.volume = 0; return a; });
  const lv = [{ v: 0 }, { v: 0 }], master = { v: 0 };
  let on = false, cur = 0, handing = false;
  const apply = () => players.forEach((a, i) => (a.volume = Math.max(0, Math.min(1, master.v * lv[i].v))));
  const play = (a) => a.play().catch(() => {});
  setInterval(() => {
    const a = players[cur];
    if (!on || !a.duration || handing || a.duration - a.currentTime > XFADE) return;
    // near the end: start the other copy from the top and crossfade into it
    handing = true;
    const prev = cur; cur = 1 - cur;
    const b = players[cur]; b.currentTime = 0; lv[cur].v = 0; play(b);
    gsap.to(lv[cur], { v: 1, duration: XFADE, ease: "sine.inOut", onUpdate: apply });
    gsap.to(lv[prev], { v: 0, duration: XFADE, ease: "sine.inOut", onUpdate: apply, onComplete: () => { players[prev].pause(); handing = false; } });
  }, 120);
  function sync() {
    $$(".sound, .i-sound").forEach((b) => b.classList.toggle("on", on));
    const l = $(".i-sound .lbl"); if (l) l.textContent = on ? "Sound on" : "Tap for sound";
  }
  function set(v) {
    on = v;
    gsap.killTweensOf(master);
    if (v) {
      if (players[cur].paused) { lv[cur].v = 1; play(players[cur]); }
      gsap.to(master, { v: VOL, duration: 2.5, ease: "sine.out", onUpdate: apply });
    } else {
      gsap.to(master, { v: 0, duration: 1.2, ease: "sine.in", onUpdate: apply, onComplete: () => { if (!on) players.forEach((a) => a.pause()); } });
    }
    sync();
  }
  return { set, toggle: () => set(!on), get on() { return on; } };
})();
// browsers only allow audio after a gesture: start the tune on the first tap/key
let soundTouched = false;
const firstGesture = (e) => {
  if (soundTouched || e.target.closest?.(".i-sound, .sound")) return;
  soundTouched = true; sound.set(true);
};
["pointerdown", "keydown", "touchend"].forEach((ev) => addEventListener(ev, firstGesture, { once: false, capture: true }));
$(".i-sound")?.addEventListener("click", () => { soundTouched = true; sound.toggle(); });
$(".sound").addEventListener("click", () => { soundTouched = true; sound.toggle(); });

/* =========================================================
   INTRO VIDEO
   A looping meditation clip; the light at the heart is where
   ENTER zooms in and opens onto the first scene.
   ========================================================= */
const introVid = $(".iv");
introVid?.play?.().catch(() => {}); // muted autoplay; if refused the poster still shows

// gentle mouse parallax on the video
let parallaxOn = true;
const ivX = $(".iv-wrap") && gsap.quickTo(".iv-wrap", "x", { duration: 1.6, ease: "power3.out" });
const ivY = $(".iv-wrap") && gsap.quickTo(".iv-wrap", "y", { duration: 1.6, ease: "power3.out" });
addEventListener("pointermove", (e) => {
  if (!parallaxOn || !$("#intro") || !ivX) return;
  ivX(-(e.clientX / innerWidth - 0.5) * 24); ivY(-(e.clientY / innerHeight - 0.5) * 14);
});

// golden motes drifting up from the heart light
function introMotes() {
  const box = $(".iv-motes"); if (!box) return;
  for (let i = 0; i < 26; i++) {
    const m = document.createElement("i"); box.appendChild(m);
    const s = rand(0.4, 1.2);
    gsap.set(m, { left: `calc(49.4% + ${rand(-14, 14)}vw)`, top: rand(55, 80) + "%", scale: s, opacity: 0 });
    gsap.timeline({ repeat: -1, delay: rand(0, 8) })
      .to(m, { opacity: rand(0.5, 1), duration: 1.2 })
      .to(m, { y: -rand(160, 420), x: rand(-60, 60), duration: rand(6, 10), ease: "sine.out" }, 0)
      .to(m, { opacity: 0, duration: 1.6 }, ">-1.8");
  }
}

/* ---------- the seven chakras along the spine ----------
   Placed in the video's own 1920x1080 space (the box copies object-fit:cover),
   so they stay on the figure at any screen size and ride the ENTER zoom. */
const CHAKRAS = [ // [name, colour, petals, y% of frame]
  ["Muladhara", "#ff3b30", 4, 80.5], ["Svadhisthana", "#ff8a1f", 6, 74.6], ["Manipura", "#ffd21f", 10, 68.4],
  ["Anahata", "#3ddc6a", 12, 61.2], ["Vishuddha", "#27b4ff", 16, 47.6], ["Ajna", "#5b5bff", 2, 39.6], ["Sahasrara", "#c45bff", 24, 34.2],
];
const ckBox = $(".ck-box");
function petalPath(n) {
  const w = n === 2 ? 15 : Math.max(3.2, 26 / Math.sqrt(n)), out = n === 2 ? 44 : n > 16 ? 33 : 37;
  const one = `M0,-17 C${w},-21 ${w * 0.8},${-out + 6} 0,${-out} C${-w * 0.8},${-out + 6} ${-w},-21 0,-17Z`;
  return Array.from({ length: n }, (_, k) => `<path d="${one}" transform="rotate(${(360 / n) * k + (n === 2 ? 90 : 0)})"/>`).join("");
}
const ckEls = ckBox ? CHAKRAS.map(([name, c, n, y], i) => {
  const el = document.createElement("div");
  el.className = "ck" + (i === 6 ? " ck-crown" : "");
  el.style.cssText = `--c:${c};top:${y}%`;
  el.title = name;
  el.innerHTML = `<svg viewBox="-50 -50 100 100"><g class="ck-pet">${petalPath(n)}</g><circle class="ck-ring" r="15"/><circle class="ck-in" r="9"/></svg><b></b><s></s>`;
  ckBox.appendChild(el);
  return el;
}) : [];
function placeChakras() {
  if (!ckBox) return;
  const W = innerWidth, H = innerHeight, k = Math.max(W / 1920, H / 1080), w = 1920 * k, h = 1080 * k;
  Object.assign(ckBox.style, { width: w + "px", height: h + "px", left: (W - w) * 0.494 + "px", top: (H - h) * 0.6 + "px" });
}
placeChakras(); addEventListener("resize", placeChakras);
gsap.set(ckEls, { scale: 0, autoAlpha: 0 });
gsap.set(".ck-beam", { scaleY: 0 });
function chakrasRise() {
  if (!ckEls.length) return;
  const RISE = 3.4, top = CHAKRAS[6][3], bot = CHAKRAS[0][3];
  const tl = gsap.timeline();
  tl.to(".ck-beam", { scaleY: 1, duration: RISE, ease: "none" }, 0);
  ckEls.forEach((el, i) => {
    const at = (RISE * (bot - CHAKRAS[i][3])) / (bot - top);
    tl.to(el, { scale: 1, autoAlpha: 1, duration: 0.9, ease: "back.out(2.4)" }, at)
      .fromTo($("s", el), { scale: 0.4, opacity: 0.9 }, { scale: 3.4, opacity: 0, duration: 1.3, ease: "power2.out" }, at)
      .add(() => {
        gsap.to($("b", el), { scale: 1.35, opacity: 0.75, duration: 1.7, yoyo: true, repeat: -1, ease: "sine.inOut" });
        gsap.to($(".ck-pet", el), { rotation: i % 2 ? -360 : 360, svgOrigin: "0 0", duration: 40 + i * 6, repeat: -1, ease: "none" });
      }, at + 0.6);
  });
  // when the crown opens, the whole column breathes once in white light
  tl.to(".ck-beam", { opacity: 1, boxShadow: "0 0 22px 4px rgba(255,240,220,.8)", duration: 0.5, yoyo: true, repeat: 1 }, RISE + 0.2);
}

// teachings that softly cycle over the video
const TEACH = [
  ["Letting Go", "You have missed the goal, when you start clinging onto things."],
  ["Real Self", "Meditation is a technique to make you aware of your real self."],
  ["Be Alert", "Each moment has to be taken as if the last one. Only then you become fully alert."],
  ["The Present", "Don't let the past or the future stand between you and the reality."],
];
let teachTimer;
function cycleTeach(i = 0) {
  const t = TEACH[i % TEACH.length], box = $(".teach"); if (!box) return;
  box.querySelector("h4").textContent = t[0]; box.querySelector("p").textContent = `“${t[1]}”`;
  gsap.fromTo(box.children, { autoAlpha: 0, y: 12, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.1, stagger: 0.12, ease: "power2.out" });
  teachTimer = gsap.delayedCall(5, () => gsap.to(box.children, { autoAlpha: 0, y: -8, filter: "blur(6px)", duration: 0.7, onComplete: () => cycleTeach(i + 1) }));
}

/* =========================================================
   INTRO
   ========================================================= */
let entered = false;

gsap.set(".iv-wrap", { opacity: 0, scale: 1.14 });
gsap.set(".iv-shade", { opacity: 0 });
gsap.set([".intro-top", ".enter", ".i-sound", ".enter-hint"], { autoAlpha: 0, y: 16 });
document.body.classList.add("in-intro"); // the (invisible) header must not catch clicks over the intro
gsap.set(".teach > *", { autoAlpha: 0 });

const loadCount = { v: 0 };
const imgReady = (img) => (img.complete && img.naturalWidth) ? Promise.resolve() : new Promise((r) => { img.onload = img.onerror = r; });
const assetsReady = Promise.race([
  Promise.all([document.fonts.ready, imgReady($(".mn-pic")),
    new Promise((r) => (!introVid || introVid.readyState >= 3) ? r() : introVid.addEventListener("canplay", r, { once: true }))]),
  new Promise((r) => setTimeout(r, 6000)), // never wait forever on a slow network
]);
gsap.to(loadCount, {
  v: 90, duration: 1.2, ease: "power2.out",
  onUpdate: () => ($(".ld-num").textContent = Math.round(loadCount.v)),
  onComplete: () => assetsReady.then(() => gsap.to(loadCount, {
    v: 100, duration: 0.3,
    onUpdate: () => ($(".ld-num").textContent = Math.round(loadCount.v)),
    onComplete: introIn,
  })),
});
function introIn() {
  introVid?.play?.().catch(() => {});
  introMotes();
  gsap.delayedCall(1.4, chakrasRise);
  gsap.delayedCall(0.8, () => (introReady = true));
  gsap.timeline()
    .to("#loader", { autoAlpha: 0, duration: 0.6, onComplete: () => $("#loader").remove() })
    // the clip breathes in out of the dark
    .to(".iv-wrap", { opacity: 1, duration: 2.2, ease: "sine.inOut" }, 0.2)
    .to(".iv-wrap", { scale: 1.04, duration: 4.5, ease: "power2.out" }, 0.2)
    .to(".iv-shade", { opacity: 1, duration: 2 }, 0.6)
    .to(".intro-top", { autoAlpha: 1, y: 0, duration: 1.4, ease: "power3.out" }, 1.4)
    .add(() => cycleTeach(0), 2.0)
    .to([".enter", ".i-sound", ".enter-hint"], { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.2 }, 2.5);
}

// any key enters the site (except modifiers, Tab and F-keys, so Ctrl+F5 etc. still work)
let introReady = false;
addEventListener("keydown", (e) => {
  if (!introReady || entered || !$("#intro") || e.repeat) return;
  if (e.ctrlKey || e.metaKey || e.altKey || /^(Shift|Control|Alt|Meta|CapsLock|Tab|F\d{1,2})$/.test(e.key)) return;
  if (e.target.closest?.(".i-sound") && (e.key === "Enter" || e.key === " ")) return; // let the sound button handle its own keys
  e.preventDefault();
  $(".enter").click();
});

$(".enter").addEventListener("click", () => {
  if (entered || $(".enter").dataset.used) return;
  $(".enter").dataset.used = 1;
  parallaxOn = false; teachTimer?.kill();
  gsap.to(".i-sound", { autoAlpha: 0, duration: 0.4 });
  const tl = gsap.timeline({
    onComplete() {
      $("#intro").remove();
      entered = true;
      showWa();
    },
  });
  const toHome = route() === "home";
  tl.to([".enter", ".enter-hint", ".teach", ".intro-top"], { autoAlpha: 0, y: -14, duration: 0.6, stagger: 0.06, ease: "power2.in" })
    // the chakras flare as we dive
    .to(".ck b", { scale: 1.9, opacity: 1, duration: 0.8, ease: "power2.out", overwrite: true }, 0)
    // dive into the light at the heart …
    .to(".iv-wrap", { scale: 3.2, x: 0, y: 0, duration: 2.1, ease: "power3.in" }, 0.1)
    .to(".iv-shade", { opacity: 0, duration: 1.2 }, 0.2)
    .to(".iv-motes", { opacity: 0, duration: 0.8 }, 0.2)
    .set(".flash", { opacity: 1 }, 0.8)
    .fromTo(".flash", { "--fr": "0vmax" }, { "--fr": "150vmax", duration: 1.5, ease: "power2.in" }, 0.8)
    // … which softens away to reveal the first scene
    .set("#intro", { background: "transparent" }, 2.2)
    .set(["#intro > :not(.flash)"], { visibility: "hidden" }, 2.2)
    .add(() => introVid?.pause(), 2.2)
    .to("#intro", { opacity: 0, duration: 1.4, ease: "sine.out" }, 2.2)
    // home is the menu: it opens as a circle growing out of the heart light
    .add(() => { syncHome(); toHome ? openMenu({ x: innerWidth * 0.494, y: innerHeight * 0.614 }) : showPage(route()); }, 1.9)
    .add(() => document.body.classList.remove("in-intro"), 2.6)
    .to(".hdr", { opacity: 1, duration: 1 }, 2.6);
});

/* =========================================================
   INK TRANSITION
   ========================================================= */
const inkBlobs = $(".ink-blobs");
for (let i = 0; i < 16; i++) {
  const b = document.createElement("div");
  const s = rand(30, 55);
  b.className = "ink-blob";
  b.style.cssText = `width:${s}vw;height:${s}vw;left:${rand(0, 100) - s / 2}%;top:${rand(0, 100) - s / 2}%;`;
  inkBlobs.appendChild(b);
}
function ink(mid) {
  const blobs = $$(".ink-blob");
  return gsap.timeline()
    .set("#ink", { visibility: "visible" })
    .fromTo(blobs, { scale: 0, opacity: 1 }, { scale: 1.5, duration: 0.75, ease: "power2.in", stagger: { each: 0.025, from: "random" } })
    .to(".ink-solid", { opacity: 1, duration: 0.15 }, 0.6)
    .add(mid)
    .to(".ink-solid", { opacity: 0, duration: 0.5, ease: "power1.out" })
    .to(blobs, { scale: 2.6, opacity: 0, duration: 1, ease: "power2.out", stagger: { each: 0.015, from: "random" } }, "<")
    .set("#ink", { visibility: "hidden" });
}

/* =========================================================
   PAGES / ROUTER
   ========================================================= */
const ROUTES = ["about", "meditation", "cause", "book", "faq", "contact"];
const route = () => { const r = location.hash.replace("#/", ""); return ROUTES.includes(r) ? r : "home"; };

function splitChars(el) {
  if (el.dataset.split) return $$(".ch", el);
  el.dataset.split = 1;
  el.innerHTML = [...el.textContent].map((c) => `<span class="ch">${c === " " ? "&nbsp;" : c}</span>`).join("");
  return $$(".ch", el);
}

/* Crossfade: the new page fades in ON TOP of the old one, so the screen
   never drops to black between pages (that light→dark→light jump was the blink). */
let pageFade;
function showPage(name) {
  const page = $("#" + name);
  const prev = $$(".page.active").find((p) => p !== page);
  if (pageFade) pageFade.progress(1);
  page.classList.add("active");
  page.scrollTop = 0;
  $(".hdr").classList.toggle("on-paper", name !== "home");
  if (prev) {
    gsap.set(prev, { zIndex: 1 });
    pageFade = gsap.fromTo(page, { zIndex: 2, opacity: 0 }, {
      opacity: 1, duration: 0.9, ease: "power2.inOut",
      onComplete() {
        $$(".page.active").forEach((p) => p !== page && p.classList.remove("active"));
        gsap.set($$(".page"), { clearProps: "zIndex,opacity" });
        pageFade = null;
      },
    });
  }

  if (name === "faq") {
    gsap.from(".faq-side .script", { autoAlpha: 0, x: -30, duration: 1.2, delay: 0.3, ease: "power3.out" });
    gsap.from(splitChars($(".faq-side .mega")), { yPercent: 60, autoAlpha: 0, duration: 1.2, stagger: 0.07, delay: 0.35, ease: "expo.out" });
    gsap.from([".faq-note", ".faq-side .box-btn"], { autoAlpha: 0, y: 14, duration: 0.9, stagger: 0.1, delay: 0.8 });
    gsap.from(".faq-rule", { scaleY: 0, transformOrigin: "top", duration: 1.4, delay: 0.4, ease: "expo.inOut" });
    gsap.from(".faq-item", { autoAlpha: 0, y: 40, duration: 0.9, stagger: 0.06, delay: 0.5, ease: "power3.out" });
  }
  if (name === "contact") {
    gsap.from(".c-script", { autoAlpha: 0, x: -30, duration: 1.2, delay: 0.5, ease: "power3.out" });
    gsap.from(splitChars($(".c-mega")), { yPercent: 60, autoAlpha: 0, duration: 1.3, stagger: 0.05, delay: 0.3, ease: "expo.out" });
    gsap.from($$(".rv", page), { autoAlpha: 0, y: 24, duration: 1, stagger: 0.1, delay: 0.8, ease: "power3.out" });
  }
  if (["about", "meditation", "cause", "book"].includes(name)) {
    gsap.from($(".pg-head .script", page), { autoAlpha: 0, x: -30, duration: 1.2, delay: 0.5, ease: "power3.out" });
    gsap.from(splitChars($(".pg-head .mega", page)), { yPercent: 60, autoAlpha: 0, duration: 1.3, stagger: 0.045, delay: 0.3, ease: "expo.out" });
    revealOnScroll(page);
  }
  if (name === "about") aboutEnter();
}

window.addEventListener("hashchange", () => {
  if (!entered) return;
  // From the (black) menu, a black ink wipe reads as a blink — dissolve the menu instead.
  syncHome();
  if (route() === "home") {
    if (!menuOpen) openMenu();
    return;
  }
  if (menuOpen) return menuToPage();
  showPage(route());
});
// the menu is the home page: no CLOSE there, and nothing needs to stay rendered behind it
function syncHome() { document.body.classList.toggle("on-home", route() === "home"); }
function clearPagesBehindMenu() {
  if (route() === "home" && menuOpen) $$(".page.active").forEach((p) => p.classList.remove("active"));
}

function menuToPage() {
  menuOpen = false;
  document.body.classList.remove("menu-open");
  $(".mb-txt").textContent = "MENU";
  $(".credits").classList.remove("open");
  gsap.timeline()
    .to([".mn-line", ".mn-no"], { yPercent: -110, autoAlpha: 0, duration: 0.45, stagger: 0.03, ease: "power2.in" })
    .to([".mn-visual", ".mn-small", ".mn-foot"], { autoAlpha: 0, duration: 0.4 }, 0)
    .add(() => showPage(route()), 0.2)          // page appears underneath the menu
    .to(menu, { autoAlpha: 0, duration: 0.8, ease: "power2.inOut" }, 0.25)
    .set([".mn-line", ".mn-no", ".mn-visual", ".mn-small", ".mn-foot"], { yPercent: 0, autoAlpha: 1 });
}
$$("[data-link]").forEach((a) =>
  a.addEventListener("click", (e) => {
    if (a.getAttribute("href") === location.hash || (a.getAttribute("href") === "#/" && route() === "home")) {
      e.preventDefault();
      if (menuOpen && route() !== "home") closeMenu();
    }
  })
);

/* =========================================================
   MENU
   ========================================================= */
let menuOpen = false;
const menu = $("#menu");
// the menu opens as a circle of light growing out of the MENU button
function menuOrigin(pt) {
  const r = $(".menu-btn").getBoundingClientRect();
  const x = pt ? pt.x : r.left + r.width / 2, y = pt ? pt.y : r.top + r.height / 2;
  menu.style.setProperty("--cx", x + "px"); menu.style.setProperty("--cy", y + "px");
  return Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
}
function openMenu(pt) {
  menuOpen = true;
  document.body.classList.add("menu-open");
  $(".mb-txt").textContent = "CLOSE";
  $(".hdr").classList.remove("on-paper");
  setMenuItem(0);
  const far = menuOrigin(pt);
  gsap.killTweensOf(menu);
  gsap.timeline({ onComplete: clearPagesBehindMenu })
    .set(menu, { autoAlpha: 1, "--r": "0px" })
    .to(menu, { "--r": far + "px", duration: pt ? 1.4 : 1.1, ease: pt ? "power2.inOut" : "power3.inOut" })
    .fromTo(".mn-line", { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.07, ease: "expo.out" }, 0.45)
    .fromTo(".mn-no", { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.8, stagger: 0.07 }, 0.6)
    .fromTo(".mn-visual", { scale: 0.85, autoAlpha: 0, rotate: -20 }, { scale: 1, autoAlpha: 1, rotate: 0, duration: 1.4, ease: "expo.out" }, 0.5)
    .fromTo([".mn-small", ".mn-foot"], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1 }, 0.9);
}
function closeMenu(instant = false) {
  if (route() === "home") return; // the menu IS the home page
  menuOpen = false;
  document.body.classList.remove("menu-open");
  $(".mb-txt").textContent = "MENU";
  $(".hdr").classList.toggle("on-paper", route() !== "home");
  $(".credits").classList.remove("open");
  gsap.killTweensOf(menu);
  if (instant) return gsap.set(menu, { autoAlpha: 0, "--r": "0px" });
  menuOrigin();
  gsap.to(menu, { "--r": "0px", duration: 0.8, ease: "power3.inOut", onComplete: () => gsap.set(menu, { autoAlpha: 0 }) });
}
// hovering a destination swaps the picture in the orb
const MN_CAPTIONS = [
  "Sit, breathe, and come home to yourself.",
  "Industrialist, seeker, and guide.",
  "Counselling and healing, one to one.",
  "Free schooling for children who need it most.",
];
function setMenuItem(i) {
  $$(".mn-item").forEach((el, k) => el.classList.toggle("active", k === i));
  $$(".mn-pic").forEach((el, k) => el.classList.toggle("on", k === i));
  const cap = $(".mn-caption");
  if (cap.textContent !== MN_CAPTIONS[i]) gsap.fromTo(cap, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.5, onStart: () => (cap.textContent = MN_CAPTIONS[i]) });
}
$$(".mn-item").forEach((el) => el.addEventListener("mouseenter", () => setMenuItem(+el.dataset.i)));
$(".mn-list").addEventListener("mouseenter", () => $(".mn-list").classList.add("hovering"));
$(".mn-list").addEventListener("mouseleave", () => $(".mn-list").classList.remove("hovering"));
$(".menu-btn").addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));
/* reveal blocks as they scroll into view inside a paper page */
/* =========================================================
   ABOUT PAGE — polaroid deck, sticky story, word light-up,
   endless glimpses with lightbox, tilting cards
   ========================================================= */
const about = $("#about");
const pols = $$(".pol");
const abWords = (() => {
  const p = $(".ab-words p");
  p.innerHTML = p.textContent.split(" ").map((w) => `<span class="w">${w}</span>`).join(" ");
  return $$(".w", p);
})();
const polRot = [-7, 5, -3, 4, 6, -5, 4, -4];
const polDepth = [0.6, 1, 0.45, 0.8, 0.7, 1.1, 0.9, 0.5];
const polX = pols.map((el) => gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }));
const polY = pols.map((el) => gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }));
let polMouse = { x: 0, y: 0 }, polDealt = false;
function placePols() {
  if (!polDealt) return;
  const sc = about.scrollTop;
  pols.forEach((el, i) => {
    polX[i](polMouse.x * 26 * polDepth[i]);
    polY[i](polMouse.y * 18 * polDepth[i] - sc * 0.35 * polDepth[i]);
  });
}
function aboutEnter() {
  polDealt = false;
  // deal the photos out of a single stack in the middle of the screen
  const hero = $(".ab-hero").getBoundingClientRect();
  pols.forEach((el, i) => {
    gsap.set(el, { x: 0, y: 0, rotate: polRot[i], clearProps: "opacity" });
    const r = el.getBoundingClientRect();
    gsap.set(el, { x: hero.width / 2 - (r.left - hero.left + r.width / 2), y: hero.height * 0.62 - (r.top - hero.top + r.height / 2), rotate: (i % 2 ? 4 : -4) * (i / 3), scale: 0.7, autoAlpha: 0 });
  });
  gsap.timeline({ delay: 0.5, onComplete: () => { polDealt = true; placePols(); } })
    .to(pols, { autoAlpha: 1, duration: 0.3, stagger: 0.04 })
    .to(pols, { x: 0, y: 0, scale: 1, rotate: (i) => polRot[i], duration: 1.3, stagger: 0.09, ease: "expo.out" }, 0.35);
  gsap.from(".ab-sub", { autoAlpha: 0, y: 12, duration: 1, delay: 1.1 });
  gsap.from(".ab-hint", { autoAlpha: 0, duration: 1, delay: 1.8 });
  setChapter(0, true);
  aboutScroll();
}
// story chapters: the one nearest the middle of the screen is "on"
let chapter = 0;
const shots = $$(".ab-shot"), chs = $$(".ab-ch");
function setChapter(i, instant = false) {
  if (i === chapter && !instant) return;
  const prev = chapter; chapter = i;
  chs.forEach((c, k) => c.classList.toggle("on", k === i));
  $(".ab-count b").textContent = String(i + 1).padStart(2, "0");
  if (instant) {
    shots.forEach((sh, k) => { gsap.set(sh, { clipPath: k === i ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)", zIndex: k === i ? 2 : 1, scale: 1 }); });
    return;
  }
  const down = i > prev;
  shots.forEach((sh) => gsap.set(sh, { zIndex: 1 }));
  gsap.set(shots[prev], { zIndex: 1 });
  gsap.fromTo(shots[i], { zIndex: 2, clipPath: down ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)", scale: 1.15 },
    { clipPath: "inset(0% 0 0% 0)", scale: 1, duration: 1.1, ease: "expo.inOut", overwrite: true });
  gsap.fromTo(".ab-count b", { yPercent: down ? 100 : -100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" });
}
function aboutScroll() {
  placePols();
  const vh = innerHeight, mid = vh / 2;
  let best = 0, bestD = Infinity;
  chs.forEach((c, k) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - mid); if (d < bestD) { bestD = d; best = k; } });
  setChapter(best);
  // words light up as the sentence travels up the screen
  const n = abWords.length;
  const box = $(".ab-words").getBoundingClientRect();
  const prog = Math.min(1, Math.max(0, (vh * 0.85 - box.top) / (vh * 0.6)));
  abWords.forEach((w, k) => (w.style.opacity = k / n < prog ? 1 : 0.14));
}
about.addEventListener("scroll", () => requestAnimationFrame(aboutScroll), { passive: true });
about.addEventListener("pointermove", (e) => {
  polMouse = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 };
  placePols();
});
// lightbox for polaroids and glimpses
const lb = $("#lightbox");
function openLightbox(src) {
  $("img", lb).src = src;
  gsap.timeline()
    .to(lb, { autoAlpha: 1, duration: 0.4 })
    .fromTo($("img", lb), { scale: 0.85, y: 20 }, { scale: 1, y: 0, duration: 0.7, ease: "expo.out" }, 0);
}
const closeLightbox = () => gsap.to(lb, { autoAlpha: 0, duration: 0.35 });
lb.addEventListener("click", closeLightbox);
addEventListener("keydown", (e) => e.key === "Escape" && closeLightbox());
$$(".gl").forEach((g) => g.addEventListener("click", () => openLightbox(g.dataset.src)));
pols.forEach((el) => el.addEventListener("click", () => openLightbox($("img", el).src)));
// cards lean towards the pointer
$$(".card.tilt").forEach((c) => {
  const rx = gsap.quickTo(c, "rotationX", { duration: 0.6, ease: "power3.out" });
  const ry = gsap.quickTo(c, "rotationY", { duration: 0.6, ease: "power3.out" });
  gsap.set(c, { transformPerspective: 800 });
  c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    ry(((e.clientX - r.left) / r.width - 0.5) * 12); rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
  });
  c.addEventListener("pointerleave", () => { rx(0); ry(0); });
});

function revealOnScroll(page) {
  const items = $$(".rv", page);
  gsap.set(items, { autoAlpha: 0, y: 40 });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      gsap.to(en.target, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out" });
      io.unobserve(en.target);
    });
  }, { root: page, threshold: 0.12 });
  items.forEach((el) => io.observe(el));
}
const credits = $(".credits");
credits.addEventListener("mouseenter", () => credits.classList.add("open"));
credits.addEventListener("mouseleave", () => credits.classList.remove("open"));
$("button", credits).addEventListener("click", () => credits.classList.toggle("open"));

/* =========================================================
   FAQ
   ========================================================= */
const faqs = [
  ["How can I concentrate while meditating?", "It is a myth that you have to concentrate. Concentration means focusing on one object — meditation is the opposite: letting go of control and simply witnessing whatever arises."],
  ["How can I control my thoughts while meditating?", "Thoughts cannot be controlled. Just observe them, without analysing them or getting attached. Once you stop getting involved with your thoughts, there is no need to control them at all."],
  ["Are the meditation sessions free?", "Yes. The weekly meditation sessions — practice of different techniques, satsang and an open Q&A — are completely free of cost."],
  ["What happens in a personal counselling & healing session?", "A one-to-one session for issues like anger, depression, anxiety, bodily problems, marriage or parenting, along with setting goals for your life."],
  ["How much does a counselling session cost?", "Each session is ₹1500, payable at the centre. Sessions are held on all Saturdays of the month."],
  ["Which time slots are available?", "12:30 – 1:30 PM, 2:00 – 3:00 PM and 3:30 – 4:30 PM. Use the Book a Session page to request one."],
  ["Which techniques can I learn?", "Beginners start with Absolute Relaxation (mindful breathing). Advanced seekers practise Chitakash Meditation — chanting, breath observation, third-eye focus and visualisation of golden light."],
  ["Where is the centre?", "#811, Basant Avenue, Farmhouse Road, near Ramji Karyana Store, Dugri, Ludhiana, Punjab."],
  ["Can I refer a child to the Henzienigma School of Education?", "Yes. The school offers free elementary education up to 5th standard to underprivileged children. Call or email us to refer a child or to help."],
  ["How do I know when the next session is?", "Call +91 98153 75455 or write to info@henzienigma.com and we will share the next session's date and time."],
];
$(".faq-list").innerHTML = faqs.map(([q, a]) => `
  <div class="faq-item">
    <button class="faq-q"><span>${q}</span><span class="faq-ico">↓</span></button>
    <div class="faq-a"><p>${a}</p></div>
  </div>`).join("");
$$(".faq-item").forEach((item) => {
  $(".faq-q", item).addEventListener("click", () => {
    const open = !item.classList.contains("open");
    $$(".faq-item.open").forEach((o) => {
      if (o !== item) { o.classList.remove("open"); gsap.to($(".faq-a", o), { height: 0, duration: 0.5, ease: "power3.inOut" }); }
    });
    item.classList.toggle("open", open);
    gsap.to($(".faq-a", item), { height: open ? "auto" : 0, duration: 0.6, ease: "power3.inOut" });
  });
});

/* =========================================================
   BOOK A SESSION (opens the visitor's email app)
   ========================================================= */
$$(".slot").forEach((b) => b.addEventListener("click", () => {
  $(".book-form [name=slot]").value = b.textContent;
  $$(".slot").forEach((x) => x.classList.remove("on"));
  b.classList.add("on");
}));
// Booking: post to Netlify Forms in the background; if that isn't available
// (e.g. the file opened locally), fall back to a pre-filled email.
$(".book-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target, f = new FormData(form), btn = $(".box-btn", form);
  const mailto = () => {
    const body = [`Name: ${f.get("name")}`, `Phone: ${f.get("phone")}`, `Preferred Saturday: ${f.get("date") || "-"}`, `Time slot: ${f.get("slot")}`, "", f.get("msg") || ""].join("\n");
    location.href = `mailto:info@henzienigma.com?subject=${encodeURIComponent("Counselling session request — " + f.get("name"))}&body=${encodeURIComponent(body)}`;
  };
  if (location.protocol === "file:") return mailto();
  btn.disabled = true; btn.textContent = "SENDING…";
  try {
    const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(f).toString() });
    if (!res.ok) throw new Error(res.status);
    $(".form-done h4 span", form).textContent = f.get("name");
    $(".form-done b", form).textContent = f.get("phone");
    form.classList.add("sent");
    gsap.from(".form-done", { autoAlpha: 0, y: 16, duration: 0.8, ease: "power3.out" });
  } catch {
    btn.disabled = false; btn.textContent = "SEND REQUEST";
    mailto();
  }
});

/* ---------- WhatsApp button: shown once the site is entered ---------- */
const showWa = () => gsap.to(".wa", { autoAlpha: 1, duration: 0.8, delay: 1 });

/* ---------- breathing exercise (in 4 · hold 4 · out 6) ----------
   the orb, glow and lotus petals swell together; ripples go out on each
   in-breath; the gold ring traces how much of the session is left */
const breathe = (() => {
  const orb = $(".br-orb"), label = $(".br-label b"), count = $(".br-count"), time = $(".br-time"), go = $(".br-go");
  if (!orb) return { stop() {} };
  // twelve lotus petals around the orb
  $(".br-petal-g").innerHTML = Array.from({ length: 12 }, (_, i) =>
    `<path transform="rotate(${i * 30})" d="M0,-44 C16,-58 16,-84 0,-98 C-16,-84 -16,-58 0,-44Z" />`).join("");
  const petals = $(".br-petals"), glow = $(".br-glow"), bar = $(".br-progress .bar"), steps = $$(".br-steps span"), ripples = $$(".br-ripple");
  let mins = 1, tl = null, ticker = null, endAt = 0, prog = null;
  const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec % 60)).padStart(2, "0")}`;
  // idle: the orb breathes softly on its own, petals turn slowly
  const idle = gsap.timeline({ repeat: -1, yoyo: true })
    .to(orb, { scale: 0.41, duration: 3, ease: "sine.inOut" }, 0)
    .to(petals, { scale: 0.6, duration: 3, ease: "sine.inOut" }, 0);
  const spin = gsap.to(petals, { rotate: 360, duration: 90, repeat: -1, ease: "none" });
  const BIG = { orb: 0.6, petals: 1, glow: 1.3 }, SMALL = { orb: 0.36, petals: 0.52, glow: 0.6 };
  const phase = (t, i, name, dur, size) => t
    .add(() => {
      label.textContent = name;
      steps.forEach((s, k) => s.classList.toggle("on", k === i));
      if (i === 0) ripples.forEach((r, k) => gsap.fromTo(r, { scale: 0.9, opacity: 0.7 }, { scale: 2.1, opacity: 0, duration: 3.2, delay: k * 0.5, ease: "sine.out" }));
    })
    .to(orb, { scale: size.orb, duration: dur, ease: "sine.inOut", onUpdate() { count.textContent = Math.max(1, Math.ceil(dur - this.time())); } })
    .to(petals, { scale: size.petals, duration: dur, ease: "sine.inOut" }, "<")
    .to(glow, { scale: size.glow, opacity: size === BIG ? 1 : 0.6, duration: dur, ease: "sine.inOut" }, "<");
  function stop(done = false) {
    tl?.kill(); tl = null; prog?.kill(); clearInterval(ticker);
    go.textContent = "BEGIN"; go.classList.remove("running");
    steps.forEach((s) => s.classList.remove("on"));
    gsap.to(orb, { scale: SMALL.orb, duration: 1.2, ease: "sine.inOut", onComplete: () => idle.restart() });
    gsap.to(petals, { scale: SMALL.petals, duration: 1.2 });
    gsap.to(glow, { scale: SMALL.glow, opacity: 1, duration: 1.2 });
    gsap.to(bar, { strokeDashoffset: done ? 0 : 1, duration: done ? 0.3 : 0.8 });
    label.textContent = done ? "Well done" : "Ready"; count.textContent = done ? "Carry this calm with you" : "";
    time.textContent = fmt(mins * 60);
  }
  function start() {
    idle.pause();
    tl = gsap.timeline({ repeat: -1 });
    phase(tl, 0, "Breathe in", 4, BIG); phase(tl, 1, "Hold", 4, BIG); phase(tl, 2, "Breathe out", 6, SMALL);
    endAt = Date.now() + mins * 60000;
    prog = gsap.fromTo(bar, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: mins * 60, ease: "none" });
    go.textContent = "STOP"; go.classList.add("running");
    ticker = setInterval(() => {
      const left = Math.round((endAt - Date.now()) / 1000);
      time.textContent = fmt(left);
      if (left <= 0) stop(true);
    }, 250);
  }
  go.addEventListener("click", () => (tl ? stop() : start()));
  $$(".br-len button").forEach((b) => b.addEventListener("click", () => {
    $$(".br-len button").forEach((x) => x.classList.toggle("on", x === b));
    mins = +b.dataset.m; if (!tl) time.textContent = fmt(mins * 60);
  }));
  return { stop: () => tl && stop() };
})();
addEventListener("hashchange", () => route() !== "meditation" && breathe.stop());
