/* MotionSites 15s launch film — deterministic timeline.
   seek(t) is pure: every visual property is a function of t. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, p) => a + (b - a) * p;
const smooth = (a, b, t) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p); };
const easeInOut = (p) => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const spring = (t, zeta = 0.86, omega = 17) => {
  if (t <= 0) return 0;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + (zeta * omega / wd) * Math.sin(wd * t));
};
const sp = (a, b, t, dur = 0.28) => spring(clamp((t - a) / dur), 0.9, 16) * (b - a) + a;
const fmt = (n) => n.toLocaleString("en-US");

const CUTS = [0, 2.0, 4.5, 7.0, 9.5, 12.0, 15.0];
const FOCUS = [[960, 540], [960, 540], [800, 470], [960, 500], [760, 540], [760, 540]];
const PANS = [[0, 0, -8, 2], [-8, 2, -10, 3], [-10, 3, 6, -3], [6, -3, 8, -4], [8, -4, 6, 0], [6, 0, 0, -3]];

const cardData = [
  { k: "alpine", t: "Alpine Home", c: "Real Estate" },
  { k: "street", t: "Street Drop", c: "Fashion" },
  { k: "hot", t: "Hot Sauce", c: "Food & Drink" },
  { k: "villa", t: "Villa Tour", c: "Real Estate" },
  { k: "record", t: "Record Wall", c: "Music" },
  { k: "oat", t: "Oat Milk", c: "Food & Drink" },
  { k: "sky", t: "Archviz Studio", c: "3D & interactive" },
  { k: "cabin", t: "Cabin Tour", c: "Real Estate" },
  { k: "tunnel", t: "Box Set", c: "Ecommerce" },
  { k: "outfit", t: "Ceramics Shop", c: "Homeware" },
  { k: "boba", t: "Boba Pour", c: "Food & Drink" },
  { k: "infinity", t: "Infinity Zoom", c: "Real Estate" }
];

const STAR = '<svg class="star" viewBox="0 0 24 24" fill="currentColor"><path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-1.8 10H4.8L3 8z"/></svg>';

function thumb(kind) {
  switch (kind) {
    case "alpine": return `<div class="th" style="background:#dfe5e8;color:#253035">
      <svg viewBox="0 0 430 242" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">
        <polygon points="0,190 90,120 150,165 220,96 300,190 360,140 430,178 430,242 0,242" fill="#9aa7ad"/>
        <polygon points="0,218 100,180 200,218 310,176 430,214 430,242 0,242" fill="#eef2f3"/>
        <polygon points="140,242 230,150 280,196 320,158 400,242" fill="#5b686e"/>
      </svg>
      <div class="tnav"><i class="w"></i><i></i><i></i></div>
      <div class="tbig" style="font-size:44px">Alpine</div><div class="tcap">2,135 m</div></div>`;
    case "street": return `<div class="th" style="background:#0c0c0e;color:#ececed">
      <div class="tnav"><i class="w"></i><i></i></div>
      ${[0, 1, 2, 3, 4, 5].map(i => `<span style="position:absolute;left:${30 + i * 62}px;top:${66 + (i % 3) * 8}px;width:34px;height:110px;background:#2a2a2e;border-radius:2px"></span><span style="position:absolute;left:${41 + i * 62}px;top:${48 + (i % 3) * 8}px;width:12px;height:12px;border-radius:50%;background:#4a4a4f"></span>`).join("")}
      <div class="tbig" style="font-size:40px;bottom:18px">Offform</div></div>`;
    case "hot": return `<div class="th" style="background:#efe3cd;color:#8e2f1e">
      <div class="tnav"><i class="w"></i><i></i><i></i></div>
      <div style="position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);width:74px;height:120px;background:#b3261e;border-radius:8px 8px 5px 5px">
        <div style="position:absolute;left:24px;top:-26px;width:26px;height:30px;background:#b3261e"></div>
        <div style="position:absolute;left:12px;top:26px;right:12px;height:38px;border:1.5px solid #f0e6d4"></div>
      </div>
      <div class="tbig" style="font-size:30px">Hot Sauce</div><div class="tcap">No. 04</div></div>`;
    case "villa": return `<div class="th" style="background:#cfe0e6;color:#26353b">
      <svg viewBox="0 0 430 242" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">
        <rect y="150" width="430" height="92" fill="#8fc4d6"/>
        <rect x="40" y="104" width="230" height="60" fill="#f7f8f8"/>
        <rect x="70" y="86" width="120" height="30" fill="#ffffff"/>
        <rect x="270" y="118" width="120" height="46" fill="#e9eeee"/>
        <rect x="60" y="122" width="60" height="42" fill="#9fb6bd"/>
        <rect x="96" y="70" width="10" height="30" fill="#cfd8db"/>
      </svg>
      <div class="tnav"><i class="w"></i><i></i></div>
      <div class="tbig" style="font-size:34px">Villa Tour</div><div class="tcap">Ibiza / 04</div></div>`;
    case "record": return `<div class="th" style="background:#ece9e1;color:#24231f">
      <div class="tnav"><i class="w"></i><i></i><i></i></div>
      ${["#c6543f", "#d7a13a", "#3f6b57", "#455a7a", "#8c5a6f", "#2f2f2c", "#d9c9a8"].map((c, i) => `<span style="position:absolute;left:${26 + i * 54}px;top:64px;width:36px;height:110px;background:${c};border-radius:1px"></span>`).join("")}
      <div style="position:absolute;left:22px;right:22px;bottom:58px;height:2px;background:#24231f"></div>
      <div class="tbig" style="font-size:24px">Record Wall</div></div>`;
    case "oat": return `<div class="th" style="background:#d6dce8;color:#1e3048">
      <div class="tnav"><i class="w"></i><i></i></div>
      <div style="position:absolute;left:60px;top:50px;width:92px;height:140px;background:#f0c94a;border-radius:3px 3px 8px 8px">
        <div style="position:absolute;left:0;top:0;width:100%;height:26px;background:#e2b53a"></div>
        <div style="position:absolute;left:16px;top:54px;font-size:10px;letter-spacing:.16em">OAT</div>
      </div>
      <div class="tbig" style="font-size:56px;left:180px;bottom:24px">Oat<br>Milk</div></div>`;
    case "sky": return `<div class="th" style="background:#a9c8e6;color:#20384f">
      <svg viewBox="0 0 430 242" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">
        <ellipse cx="90" cy="80" rx="70" ry="26" fill="#e8f0f7"/><ellipse cx="250" cy="130" rx="90" ry="30" fill="#dfeaf4"/>
        <polygon points="196,0 236,0 214,242 176,242" fill="#f4f8fa"/>
        <polygon points="206,0 226,0 208,242 190,242" fill="#ffffff"/>
      </svg>
      <div class="tnav" style="color:#f4f8fa"><i class="w"></i><i></i></div>
      <div class="tbig" style="font-size:38px;color:#17324a">Archviz</div><div class="tcap" style="color:#17324a">3D 2026</div></div>`;
    case "cabin": return `<div class="th" style="background:#1a232a;color:#e9eef0">
      <svg viewBox="0 0 430 242" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">
        <rect y="150" width="430" height="92" fill="#dfe7ea"/>
        <polygon points="80,150 180,86 280,150" fill="#2f3a40"/>
        <rect x="120" y="120" width="120" height="42" fill="#252f34"/>
        <rect x="150" y="132" width="26" height="30" fill="#e0a24a"/>
        <rect x="196" y="132" width="26" height="30" fill="#e0a24a"/>
      </svg>
      <div class="tnav"><i class="w"></i><i></i><i></i></div>
      <div class="tbig" style="font-size:34px;color:#16232a">Cabin Tour</div><div class="tcap" style="color:#16232a">-4°C</div></div>`;
    case "tunnel": return `<div class="th" style="background:#070709;color:#f2f2f2">
      <svg viewBox="0 0 430 242" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">
        ${[0, 1, 2, 3, 4].map(i => { const s = 1 - i * 0.17; const w = 300 * s, h = 170 * s; return `<rect x="${215 - w / 2}" y="${121 - h / 2}" width="${w}" height="${h}" fill="none" stroke="#8f8f96" stroke-width="1" opacity="${0.9 - i * 0.15}"/>`; }).join("")}
        ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${8 + i * 72}" y="${24 + (i % 2) * 6}" width="44" height="60" fill="#1c1c21" stroke="#3a3a40"/>`).join("")}
        ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${8 + i * 72}" y="${160 - (i % 2) * 6}" width="44" height="60" fill="#1c1c21" stroke="#3a3a40"/>`).join("")}
      </svg>
      <div class="tnav"><i class="w"></i><i></i></div>
      <div class="tbig" style="font-size:22px;left:50%;top:50%;transform:translate(-50%,-50%);bottom:auto">Box Set</div></div>`;
    case "outfit": return `<div class="th" style="background:#e8e6e1;color:#22221f">
      <div class="tnav"><i class="w"></i><i></i><i></i></div>
      ${[0, 1, 2, 3, 4].map(i => `<span style="position:absolute;left:${58 + i * 66}px;top:${64 + (i % 2) * 5}px;width:42px;height:120px;background:${["#2d2d2a", "#7d7a70", "#3f4a5a", "#8d6a52", "#2d2d2a"][i]};border-radius:4px 4px 1px 1px"></span><span style="position:absolute;left:${70 + i * 66}px;top:${48 + (i % 2) * 5}px;width:16px;height:16px;border-radius:50%;background:#c9b7a6"></span>`).join("")}
      <div class="tbig" style="font-size:26px">Ceramics</div><div class="tcap">05 looks</div></div>`;
    case "boba": return `<div class="th" style="background:#e6d8c2;color:#4b3020">
      <div class="tnav"><i class="w"></i><i></i></div>
      <div style="position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);width:86px;height:120px;background:#f2e8d6;border:2px solid #4b3020;border-radius:6px 6px 12px 12px;overflow:hidden">
        <div style="position:absolute;left:0;right:0;bottom:0;height:74px;background:#8a5a38"></div>
        <div style="position:absolute;left:10px;bottom:10px;width:10px;height:10px;border-radius:50%;background:#3a2418"></div>
        <div style="position:absolute;left:36px;bottom:18px;width:10px;height:10px;border-radius:50%;background:#3a2418"></div>
        <div style="position:absolute;left:58px;bottom:8px;width:10px;height:10px;border-radius:50%;background:#3a2418"></div>
      </div>
      <div class="tbig" style="font-size:40px">Boba</div><div class="tcap">Pour 01</div></div>`;
    default: return `<div class="th" style="background:#d8dde0;color:#2b363b">
      <svg viewBox="0 0 430 242" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">
        <rect x="40" y="40" width="140" height="170" fill="#f4f6f6"/><rect x="200" y="64" width="180" height="146" fill="#eef1f1"/>
        <rect x="70" y="70" width="80" height="60" fill="#c3ced2"/><rect x="230" y="94" width="110" height="86" fill="#b7c3c8"/>
        <rect x="150" y="120" width="42" height="90" fill="#ffffff"/>
      </svg>
      <div class="tnav"><i class="w"></i><i></i></div>
      <div class="tbig" style="font-size:26px">Infinity Zoom</div><div class="tcap">Space 08</div></div>`;
  }
}

/* ── build the library grid ─────────────────────────────── */
$("#cards").innerHTML = cardData.map((d, i) => `<article class="card" data-kind="${d.k}" data-i="${i}">
  <div class="thumb">${thumb(d.k)}</div>
  <div class="meta"><h3>${d.t}</h3><span>${d.c}</span>${STAR}</div>
</article>`).join("");

/* ── measured stage anchors, filled after fonts load ────── */
const scenes = $$(".scene");
const cams = scenes.map((s) => $(".cam", s));
let A = null;
let W = null;

const rect = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom };
};

function measure() {
  scenes.forEach((s) => s.classList.add("on"));
  cams.forEach((c) => { c.style.transform = "none"; });

  A = {
    logoEnd: { x: 550, y: 320, w: 820, h: 125 },
    wordbox: rect($("#wordbox")),
    weeks: rect($("#weeks")),
    search: rect($("#search")),
    card0: rect($(".card")),
    preview: rect($("#preview")),
    panel: rect($(".panel")),
    customize: rect($("#customize")),
    customizeLabel: rect($("#customize-label")),
    prompt: rect($("#prompt-card")),
    copyBtn: rect($("#copy-btn")),
    build: rect($("#build")),
    liveDot: rect($("#b-live-dot")),
    pcLine: rect($("#pc-lines i:last-child"))
  };

  W = [];
  const node = $("#minutes").firstChild;
  const rng = document.createRange();
  for (let i = 0; i <= 8; i++) {
    rng.setStart(node, 0);
    rng.setEnd(node, i);
    W.push(rng.getBoundingClientRect().width);
  }

  scenes.forEach((s) => s.classList.remove("on"));
  buildCursor();
}

/* typewriter helpers */
const typedWidth = (p, n) => {
  const f = clamp(p) * n;
  const i = Math.floor(f), k = Math.min(n, i + 1);
  return lerp(W[i], W[k], f - i);
};

function sceneAt(t) {
  for (let i = 0; i < 6; i++) if (t < CUTS[i + 1]) return i;
  return 5;
}

function camera(i, t) {
  const z0 = 1 + i * 0.02, z1 = z0 + 0.02;
  const p = clamp((t - CUTS[i]) / (CUTS[i + 1] - CUTS[i]));
  const e = p * 0.65 + easeInOut(p) * 0.35;
  const z = lerp(z0, z1, e);
  const [fx, fy] = FOCUS[i];
  const pan = PANS[i];
  return { z, fx, fy, px: lerp(pan[0], pan[2], e), py: lerp(pan[1], pan[3], e) };
}
const toScreen = (a, c) => ({ x: c.fx + (a.x - c.fx) * c.z + c.px, y: c.fy + (a.y - c.fy) * c.z + c.py, w: a.w * c.z, h: a.h * c.z });

/* ── scenes ─────────────────────────────────────────────── */
const el = {
  l1: $("#hook-l1"), l2: $("#hook-l2"), rule: $("#hook-rule"), stats: $("#hook-stats"),
  note: $("#hook-note"), weeks: $("#weeks"), strike: $("#strike"), minutes: $("#minutes"),
  brand: $(".brand-corner"),
  search: $("#search"), searchText: $("#search-text"), cards: $$(".card"), chips: $$(".chip"),
  pvStage: $("#pv-stage"), pvScroll: $("#pv-scroll"), pvTitle: $("#pv-title"), pvElev: $("#pv-elev"), pvSvg: $("#pv-svg"), pvTrack: $("#pv-track"), cust: $("#customize"),
  promptCard: $("#prompt-card"), build: $("#build"), bPage: $("#b-page"),
  bNav: $("#b-nav"), bHero: $("#b-hero"), bTitle: $("#b-title"), bCols: $("#b-cols"), bLive: $("#b-live"), bDot: $("#b-live-dot"),
  copyBtn: $("#copy-btn"), copyLabel: $("#copy-label"),
  bigWrap: $(".big-num-wrap"), bigNum: $("#big-num"), ticks: $$(".tick"), trRule: $("#tr-rule"),
  endLogo: $("#end-logo"), endMile: $("#end-milestone"), endNum: $("#end-num"), endSub: $("#end-sub"), endThanks: $("#end-thanks"), endKicker: $(".end-kicker"), endRule: $("#end-rule"),
  thread: $("#thread"), thread2: $("#thread2"), tlogo: $("#tlogo"),
  cursor: $("#cursor"), ring: $("#ring"), grid: $("#grid-bg")
};

function render0(u, t) {
  const p1 = smooth(0, 0.34, u), p2 = smooth(0.05, 0.4, u);
  el.l1.style.clipPath = `inset(0 ${(1 - p1) * 100}% 0 0)`;
  el.l1.style.transform = `translateX(${(1 - p1) * -26}px)`;
  el.l2.style.clipPath = `inset(0 ${(1 - p2) * 100}% 0 0)`;
  el.l2.style.transform = `translateX(${(1 - p2) * -26}px)`;
  el.brand.style.clipPath = `inset(0 ${(1 - smooth(0, 0.22, u)) * 100}% 0 0)`;
  el.rule.style.transform = `scaleX(${smooth(0.3, 0.72, u)})`;
  const ps = smooth(0.72, 1.06, u);
  el.stats.style.clipPath = `inset(${(1 - ps) * 100}% 0 0 0)`;
  el.stats.style.transform = `translateY(${(1 - ps) * 16}px)`;
  const pn = smooth(0.92, 1.2, u);
  el.note.style.clipPath = `inset(${(1 - pn) * 100}% 0 0 0)`;
  el.note.style.transform = `translateY(${(1 - pn) * 12}px)`;

  const strike = smooth(1.02, 1.28, u);
  el.strike.style.transform = `scaleX(${strike})`;

  const collapse = smooth(1.3, 1.5, u);
  el.weeks.style.clipPath = `inset(0 0 ${collapse * 100}% 0)`;
  el.weeks.style.transform = `translateY(${collapse * -14}px)`;

  const tp = smooth(1.52, 1.96, u);
  const wpx = typedWidth(tp, 8);
  el.minutes.style.clipPath = `inset(0 ${W[8] - wpx}px 0 0)`;
}

function render1(u, t) {
  const open = smooth(0.02, 0.28, u);
  el.search.style.width = `${42 + 252 * open}px`;
  const tp = smooth(0.15, 0.55, u);
  const n = Math.round(tp * 6);
  el.searchText.textContent = "alpine".slice(0, n);
  const f = smooth(0.66, 0.94, u);
  el.cards.forEach((c, i) => {
    if (i === 0) {
      c.classList.toggle("sel", f > 0.25);
      c.style.transform = `translateY(${-10 * f}px) scale(${1 + 0.03 * f})`;
      c.style.zIndex = f > 0.25 ? 5 : 1;
    } else {
      c.style.opacity = String(1 - 0.8 * f);
      c.style.transform = `scale(${1 - 0.02 * f})`;
    }
  });
  el.chips[0].style.opacity = String(1 - 0.5 * f);
}

function render2(u, t) {
  el.pvTitle.style.clipPath = `inset(0 ${(1 - smooth(0, 0.45, u)) * 100}% 0 0)`;
  el.pvElev.style.opacity = String(smooth(0.1, 0.45, u));
  el.pvTrack.style.opacity = String(smooth(0.32, 0.58, u));
  const scroll = smooth(0.15, 0.95, u);
  el.pvScroll.style.transform = `translateY(${-24 * scroll}px)`;
  const drag = smooth(0.45, 1.05, u);
  el.pvStage.style.transform = `translateX(${-62 * drag}px) scale(${1.03 + 0.015 * scroll})`;
  const press = smooth(1.86, 1.94, u) * (1 - smooth(1.96, 2.04, u));
  el.cust.style.transform = `scale(${1 - 0.025 * press})`;
  el.cust.style.background = press > 0.1 ? "#26262c" : "#1b1b20";
}

function render3(u, t) {
  const done = u > 0.5;
  el.copyBtn.classList.toggle("done", done);
  el.copyLabel.textContent = done ? "Copied" : "Copy prompt";
  el.copyBtn.querySelector("svg").innerHTML = done
    ? '<path d="M4 12.5l5 5L20 6.5"/>'
    : '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h8"/>';

  const p = smooth(0.55, 0.85, u);
  el.build.style.clipPath = p <= 0
    ? "inset(540px 960px 540px 960px round 20px)"
    : `inset(${lerp(120, 0, p)}px ${lerp(1020, 0, p)}px ${lerp(150, 0, p)}px ${lerp(130, 0, p)}px round ${lerp(20, 0, p)}px)`;

  const nav = smooth(0.8, 0.92, u);
  el.bNav.style.clipPath = `inset(0 0 ${(1 - nav) * 100}% 0)`;
  const hero = smooth(0.55, 0.8, u);
  el.bHero.style.clipPath = `inset(${(1 - hero) * 100}% 0 0 0)`;
  el.bHero.style.transform = `translateY(${(1 - hero) * 30}px)`;
  const title = smooth(0.56, 0.74, u);
  el.bTitle.style.clipPath = `inset(0 ${(1 - title) * 100}% 0 0)`;
  const cols = smooth(0.9, 1.06, u);
  el.bCols.style.clipPath = `inset(${(1 - cols) * 100}% 0 0 0)`;
  el.bCols.style.transform = `translateY(${(1 - cols) * 40}px)`;

  const live = smooth(1.3, 1.48, u);
  el.bLive.style.transform = `translateY(${(1 - live) * 14}px)`;
  el.bLive.style.opacity = String(live);
  el.bDot.style.opacity = "0";
}

function render4(u, t) {
  const p = smooth(0.12, 2.0, u);
  el.bigNum.textContent = fmt(Math.round(1000000 * p));
  el.ticks.forEach((tk, i) => tk.classList.toggle("on", i === 7 && p > 0.985));
  el.trRule.style.transform = `scaleX(${smooth(0.15, 0.75, u)})`;
}

function render5(u, t) {
  const k = smooth(0.86, 1.02, u);
  el.endKicker.style.opacity = String(k);
  el.endKicker.style.transform = `translateY(${(1 - k) * 7}px)`;
  el.endRule.style.transform = `scaleX(${smooth(1.0, 1.22, u)})`;

  const mp = smooth(1.36, 1.5, u);
  el.endMile.style.clipPath = `inset(0 ${(1 - mp) * 100}% 0 0)`;
  el.endMile.style.transform = `translateY(${(1 - mp) * 16}px)`;

  const p = smooth(1.4, 2.0, u);
  el.endNum.textContent = fmt(Math.round(1000000 * p));

  const sp = smooth(2.24, 2.4, u);
  el.endSub.style.clipPath = `inset(0 ${(1 - sp) * 100}% 0 0)`;
  el.endSub.style.transform = `translateY(${(1 - sp) * 8}px)`;

  const q = smooth(2.56, 2.72, u);
  el.endThanks.style.clipPath = `inset(0 ${(1 - q) * 100}% 0 0)`;
  el.endThanks.style.transform = `translateY(${(1 - q) * 10}px)`;
}

/* ── the through-line object ────────────────────────────── */
function threadFor(i, u, t) {
  const z = camera(i, t).z;
  let a = { x: 0, y: 0, w: 8, h: 100, r: 4, color: "var(--acc)", op: 1 };
  let second = null;

  if (i === 0) {
    const topY = A.weeks.y + 8;
    const fullH = A.weeks.h * 0.78;
    const strikeY = A.weeks.y + A.weeks.h * 0.54 - 5;
    const flat = smooth(1.0, 1.06, u);
    const slide = smooth(1.06, 1.3, u);
    const rise = smooth(1.3, 1.46, u);
    let x = A.weeks.r + 8;
    let y = lerp(topY, strikeY, flat);
    let h = lerp(fullH, 10, flat);
    x = lerp(x, A.weeks.x - 7, slide);
    y = lerp(y, topY, rise);
    h = lerp(h, fullH, rise);
    if (u > 1.5) x = A.wordbox.x + typedWidth(smooth(1.52, 1.96, u), 8) - 3;
    a = { x, y, w: 8, h, r: 4, color: "var(--acc)", op: 1 };
    if (u < 0.14) a.op = 0;
    if (u > 0.4 && u < 0.52) a.h *= 0.58;
    if (u > 0.72 && u < 0.84) a.h *= 0.58;
  } else if (i === 1) {
    const open = smooth(0.02, 0.28, u);
    const typeW = 48 * smooth(0.15, 0.55, u);
    const sx = A.search.x + 50 + typeW;
    const sy = A.search.y + 12;
    const toCard = smooth(0.6, 0.76, u);
    const pulse = smooth(2.0, 2.06, u) * (1 - smooth(2.08, 2.14, u));
    a = {
      x: lerp(sx, A.card0.x - 6, toCard),
      y: lerp(sy, A.card0.y, toCard),
      w: lerp(3, 6 + 4 * pulse, toCard),
      h: lerp(18, A.card0.h, toCard),
      r: 2, color: "var(--acc)", op: 1
    };
    if (open < 0.02) a.op = 0;
  } else if (i === 2) {
    const pv = A.preview, cl = A.customizeLabel, cu = A.customize;
    const scroll = smooth(0.15, 0.95, u);
    const toPill = smooth(1.12, 1.52, u);
    let op = 1;
    if (u > 1.56 && u < 1.88) op = Math.floor((u - 1.56) / 0.22) % 2 === 0 ? 1 : 0.12;
    a = {
      x: lerp(pv.r - 9, cl.x - 12, toPill),
      y: lerp(pv.y + 96 + 118 * scroll, cu.y + (cu.h - 22) / 2, toPill),
      w: lerp(3, 2, toPill),
      h: lerp(118, 22, toPill),
      r: 2, color: "var(--acc)", op
    };
  } else if (i === 3) {
    const line = A.pcLine;
    const toLive = smooth(1.05, 1.86, u);
    const pulse = smooth(1.86, 1.94, u) * (1 - smooth(1.98, 2.06, u));
    let x = lerp(line.r + 7, A.liveDot.x + 1.5, toLive);
    let y = lerp(line.y - 3, A.liveDot.y + 1.5, toLive);
    let w = lerp(2, 7 + 3 * pulse, toLive);
    let h = lerp(18, 7 + 3 * pulse, toLive);
    a = { x, y, w, h, r: lerp(1, 3.5, toLive), color: "var(--acc)", op: 1 };
  } else if (i === 4) {
    const grow = smooth(0.1, 1.95, u);
    const h = Math.max(8, 470 * grow);
    const narrow = smooth(2.08, 2.36, u);
    const w = lerp(45, 8.5, narrow);
    a = { x: 1718.5 - w / 2, y: 780 - h, w, h, r: 0, color: "var(--acc)", op: 1 };
  } else {
    const exp = smooth(0.46, 0.72, u);
    const start = { x: 1714.25, y: 310, w: 8.5, h: 470 };
    const stem = { x: A.logoEnd.x + 8.5, y: A.logoEnd.y, w: 8.5, h: A.logoEnd.h };
    const tp = u <= 0 ? 0 : spring(u, 0.9, 9);
    const xEnd = lerp(stem.x, A.logoEnd.x, exp);
    let x = lerp(start.x, xEnd, tp);
    let y = lerp(start.y, stem.y, tp);
    let w = lerp(8.5, A.logoEnd.w, exp);
    let h = lerp(start.h, stem.h, tp);
    a = { x, y, w, h, r: 0, color: exp > 0.01 ? "transparent" : "var(--acc)", op: 1 };
    el.tlogo.style.opacity = exp > 0.005 ? "1" : "0";
    el.tlogo.style.height = `${stem.h * z}px`;
    el.tlogo.style.width = `${A.logoEnd.w * z}px`;
    el.tlogo.style.left = `${lerp(-8.5 * z, 0, exp)}px`;
    el.tlogo.style.top = "0px";
  }
  return { a, second };
}

function applyThread(i, u, t, c) {
  const { a, second } = threadFor(i, u, t);
  const s = toScreen(a, c);
  el.thread.style.transform = `translate(${s.x}px, ${s.y}px)`;
  el.thread.style.width = `${Math.max(0, s.w)}px`;
  el.thread.style.height = `${Math.max(0, s.h)}px`;
  el.thread.style.borderRadius = `${a.r}px`;
  el.thread.style.background = a.color;
  el.thread.style.opacity = String(a.op);
  if (second) {
    const s2 = toScreen(second, c);
    el.thread2.style.transform = `translate(${s2.x}px, ${s2.y}px)`;
    el.thread2.style.width = `${Math.max(0, s2.w)}px`;
    el.thread2.style.height = `${Math.max(0, s2.h)}px`;
    el.thread2.style.borderRadius = `${second.r}px`;
    el.thread2.style.opacity = String(second.op);
    el.thread2.style.background = second.color;
  } else {
    el.thread2.style.opacity = "0";
  }
}

/* ── cursor ─────────────────────────────────────────────── */
let CURSOR = [];
let CLICKS = [];
let DRAG = { a: -1, b: -1 };

function buildCursor() {
  const s = A.search, c0 = A.card0, cu = A.customize, cb = A.copyBtn, b = A.build, p = A.preview;
  const sx = s.x + 40, sy = s.y + 21;
  const cx = c0.x + c0.w / 2, cy = c0.y + c0.h / 2;
  const ux = cu.x + cu.w / 2, uy = cu.y + cu.h / 2;
  const bx = cb.x + cb.w / 2, by = cb.y + cb.h / 2;
  CURSOR = [
    { t: 0, x: 1200, y: 980, v: 0 },
    { t: 1.94, x: sx, y: sy, v: 0 },
    { t: 2.08, x: sx, y: sy, v: 1 },
    { t: 2.62, x: sx, y: sy, v: 1 },
    { t: 3.2, x: cx, y: cy, v: 1 },
    { t: 4.0, x: cx, y: cy, v: 1 },
    { t: 4.4, x: cx, y: cy, v: 1 },
    { t: 4.56, x: p.x + 470, y: p.y + 330, v: 1 },
    { t: 4.95, x: p.x + 620, y: p.y + 356, v: 1 },
    { t: 5.55, x: p.x + 560, y: p.y + 348, v: 1 },
    { t: 6.15, x: ux, y: uy, v: 1 },
    { t: 6.5, x: ux, y: uy, v: 1 },
    { t: 6.85, x: ux, y: uy, v: 1 },
    { t: 7.05, x: A.pcLine.r + 40, y: A.pcLine.y, v: 1 },
    { t: 7.35, x: bx, y: by, v: 1 },
    { t: 7.5, x: bx, y: by, v: 1 },
    { t: 7.62, x: bx + 40, y: by - 30, v: 1 },
    { t: 8.15, x: bx + 90, y: by - 70, v: 0 },
    { t: 9.3, x: bx + 90, y: by - 70, v: 0 }
  ];
  CLICKS = [
    { t: 2.62, x: sx, y: sy },
    { t: 4.0, x: cx, y: cy },
    { t: 6.5, x: ux, y: uy },
    { t: 7.5, x: bx, y: by }
  ];
  DRAG = { a: 4.95, b: 5.55 };
}

function cursorAt(t) {
  let i = 0;
  while (i < CURSOR.length - 1 && CURSOR[i + 1].t <= t) i++;
  const k0 = CURSOR[i], k1 = CURSOR[Math.min(i + 1, CURSOR.length - 1)];
  let x = k0.x, y = k0.y, v = k0.v;
  if (k1 !== k0 && t >= k0.t) {
    const p = spring(clamp((t - k0.t) / Math.max(0.12, k1.t - k0.t)), 0.92, 15);
    x = lerp(k0.x, k1.x, p); y = lerp(k0.y, k1.y, p); v = k1.v;
  }
  let press = 0;
  for (const c of CLICKS) if (t >= c.t && t < c.t + 0.14) press = 1;
  if (t >= DRAG.a && t <= DRAG.b) press = 1;
  return { x, y, v, press };
}

function applyCursor(i, t, c) {
  const { x, y, v, press } = cursorAt(t);
  const s = toScreen({ x, y, w: 0, h: 0 }, c);
  el.cursor.style.transform = `translate(${s.x - 4}px, ${s.y - 2}px) scale(${1 - 0.14 * press})`;
  el.cursor.style.opacity = String(v);
  el.ring.style.opacity = "0";
  for (const ct of CLICKS) {
    const age = t - ct.t;
    if (age >= 0 && age <= 0.3) {
      const cc = camera(sceneAt(ct.t - 0.001), ct.t);
      const p = toScreen({ x: ct.x, y: ct.y, w: 0, h: 0 }, cc);
      const r = 6 + age * 46;
      el.ring.style.opacity = String(0.55 * (1 - age / 0.22));
      el.ring.style.width = `${r * 2}px`;
      el.ring.style.height = `${r * 2}px`;
      el.ring.style.transform = `translate(${p.x - r}px, ${p.y - r}px)`;
      break;
    }
  }
}

/* ── master seek ────────────────────────────────────────── */
function seek(t) {
  t = clamp(t, 0, 15);
  const i = sceneAt(t);
  const u = t - CUTS[i];
  const c = camera(i, t);

  scenes.forEach((s, k) => {
    const on = k === i;
    s.classList.toggle("on", on);
    if (on) cams[k].style.transform = `translate(${c.fx + c.px}px, ${c.fy + c.py}px) scale(${c.z}) translate(${-c.fx}px, ${-c.fy}px)`;
  });

  render0(u, t); render1(u, t); render2(u, t); render3(u, t); render4(u, t); render5(u, t);
  applyThread(i, u, t, c);
  applyCursor(i, t, c);

  el.grid.style.backgroundPosition = `${-t * 3}px ${-t * 1.5}px`;
  el.grid.style.opacity = i === 0 || i === 5 ? "0.5" : "0.3";
}

window.seek = seek;
window.THREAD_NAME = "The Caret";
window.__READY__ = false;

const q = new URLSearchParams(location.search);
const startAt = parseFloat(q.get("t") || "0");

Promise.all([
  document.fonts.load("400 138px RF"),
  document.fonts.load("800 138px RF"),
  document.fonts.load("400 16px RF")
]).then(() => document.fonts.ready).then(() => {
  requestAnimationFrame(() => {
    measure();
    if (el.endNum) {
      const cs = getComputedStyle(el.endNum);
      const probe = document.createElement("b");
      probe.textContent = "1,000,000";
      probe.style.cssText = "position:absolute;left:-9999px;top:0;white-space:nowrap;display:inline-block;"
        + `font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};font-stretch:${cs.fontStretch};`
        + `letter-spacing:${cs.letterSpacing};font-variant-numeric:tabular-nums;`;
      document.body.appendChild(probe);
      el.endNum.style.width = probe.getBoundingClientRect().width + "px";
      probe.remove();
    }
    document.body.classList.add("ready");
    seek(startAt);
    window.__READY__ = true;
  });
});
