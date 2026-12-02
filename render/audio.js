/* 15s / 120 BPM score, written in code, rendered offline to WAV. */
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const PAGE = `
(() => {
  const SR = 48000, DUR = 15, B = 60 / 120;
  const ctx = new OfflineAudioContext(2, SR * DUR, SR);

  // deterministic noise
  let seed = 20261201;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const noiseBuf = (sec) => {
    const b = ctx.createBuffer(2, Math.ceil(SR * sec), SR);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
    return b;
  };
  const N = noiseBuf(4);

  const master = ctx.createGain(); master.gain.value = 1;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -20; comp.knee.value = 14; comp.ratio.value = 3.2;
  comp.attack.value = 0.005; comp.release.value = 0.22;
  const shelf = ctx.createBiquadFilter(); shelf.type = "highshelf"; shelf.frequency.value = 6500; shelf.gain.value = -2.5;
  master.connect(comp); comp.connect(shelf); shelf.connect(ctx.destination);

  const gainNode = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const env = (g, t, a, peak, d) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  };

  /* ── voices ─────────────────────────────── */
  function kick(t, v = 0.9) {
    const o = ctx.createOscillator(), g = gainNode(0);
    o.type = "sine";
    o.frequency.setValueAtTime(132, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.1);
    env(g, t, 0.004, v, 0.26);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.34);
    const n = ctx.createBufferSource(); n.buffer = N;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1800;
    const ng = gainNode(0); env(ng, t, 0.001, 0.09, 0.02);
    n.connect(hp); hp.connect(ng); ng.connect(master); n.start(t); n.stop(t + 0.05);
  }
  function bass(t, f, v = 0.42, d = 0.28) {
    const o = ctx.createOscillator(), g = gainNode(0), lp = ctx.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.value = f;
    lp.type = "lowpass"; lp.frequency.setValueAtTime(420, t); lp.frequency.exponentialRampToValueAtTime(160, t + d);
    env(g, t, 0.008, v, d);
    o.connect(lp); lp.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.1);
    const s = ctx.createOscillator(), sg = gainNode(0);
    s.type = "sine"; s.frequency.value = f / 2;
    env(sg, t, 0.01, v * 0.7, d);
    s.connect(sg); sg.connect(master); s.start(t); s.stop(t + d + 0.1);
  }
  function pluck(t, f, v = 0.13, pan = 0) {
    const o = ctx.createOscillator(), g = gainNode(0), lp = ctx.createBiquadFilter(), p = ctx.createStereoPanner();
    o.type = "triangle"; o.frequency.value = f;
    lp.type = "lowpass"; lp.frequency.value = 3200;
    p.pan.value = pan;
    env(g, t, 0.004, v, 0.16);
    o.connect(lp); lp.connect(g); g.connect(p); p.connect(master);
    o.start(t); o.stop(t + 0.24);
  }
  function pad(t, freqs, dur, v = 0.05) {
    freqs.forEach((f, i) => {
      for (const det of [-4, 4]) {
        const o = ctx.createOscillator(), g = gainNode(0), lp = ctx.createBiquadFilter(), p = ctx.createStereoPanner();
        o.type = "sawtooth"; o.frequency.value = f; o.detune.value = det;
        lp.type = "lowpass"; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(1500, t + dur * 0.6);
        p.pan.value = (i % 2 ? 0.35 : -0.35) + (det > 0 ? 0.1 : -0.1);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(v, t + 0.3);
        g.gain.setValueAtTime(v, t + dur - 0.25);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);
        o.connect(lp); lp.connect(g); g.connect(p); p.connect(master);
        o.start(t); o.stop(t + dur + 0.45);
      }
    });
  }
  function hat(t, v = 0.055) {
    const n = ctx.createBufferSource(); n.buffer = N;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 8500;
    const g = gainNode(0); env(g, t, 0.001, v, 0.035);
    n.connect(hp); hp.connect(g); g.connect(master); n.start(t); n.stop(t + 0.06);
  }
  function tick(t, v = 0.1) {
    const n = ctx.createBufferSource(); n.buffer = N;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = 1.2;
    const g = gainNode(0); env(g, t, 0.001, v, 0.012);
    n.connect(bp); bp.connect(g); g.connect(master); n.start(t); n.stop(t + 0.04);
  }
  function riser(t0, t1, v = 0.1) {
    const n = ctx.createBufferSource(); n.buffer = N; n.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(300, t0); bp.frequency.exponentialRampToValueAtTime(7000, t1);
    const g = gainNode(0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t1 - 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.06);
    n.connect(bp); bp.connect(g); g.connect(master); n.start(t0); n.stop(t1 + 0.1);
  }
  function impact(t) {
    const o = ctx.createOscillator(), g = gainNode(0);
    o.type = "sine"; o.frequency.setValueAtTime(80, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.7);
    env(g, t, 0.004, 0.85, 0.9);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.0);
    const n = ctx.createBufferSource(); n.buffer = N;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 520;
    const ng = gainNode(0); env(ng, t, 0.002, 0.22, 0.5);
    n.connect(lp); lp.connect(ng); ng.connect(master); n.start(t); n.stop(t + 0.7);
  }

  /* ── harmony ────────────────────────────── */
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // Fmaj9 / Cmaj9 / Am9 / G6/9, resolving to C
  const chords = [
    { t: 0,   d: 2.0, root: 41, notes: [53, 57, 60, 64] },        // F
    { t: 2,   d: 2.5, root: 36, notes: [48, 52, 55, 59] },        // C
    { t: 4.5, d: 2.5, root: 45, notes: [57, 60, 64, 67] },        // A
    { t: 7,   d: 2.5, root: 43, notes: [55, 59, 62, 64] },        // G
    { t: 9.5, d: 2.5, root: 41, notes: [53, 57, 60, 64] },        // F
    { t: 12,  d: 3.0, root: 36, notes: [48, 52, 55, 59] },        // C (payoff)
  ];
  chords.forEach((c, i) => pad(c.t, c.notes.map(hz), c.d, i === 5 ? 0.075 : 0.055));

  /* ── drums + bass ───────────────────────── */
  // hook: two soft sub hits, no drums
  bass(0, hz(41), 0.3, 0.9);
  bass(1.0, hz(41), 0.22, 0.5);
  tick(0, 0.07);

  for (let beat = 4; beat < 24; beat++) {           // 2.0 → 12.0, every beat
    const t = beat * 0.5;
    if (t >= 11.5) continue;                        // breath before the payoff
    kick(t, beat % 2 === 0 ? 0.95 : 0.72);
    hat(t + 0.25, 0.06);
    if (beat % 2 === 0) hat(t + 0.375, 0.03);
  }
  kick(12, 1.0);
  kick(14, 0.55);

  const bassPat = [0, 0.5, 1.0, 1.5];
  chords.forEach((c) => {
    if (c.t > 12.2) return;
    bassPat.forEach((o, k) => {
      const t = c.t + o;
      if (t >= 11.5 && t < 12) return;
      bass(t, hz(c.root - 12 + (k === 3 ? 7 : 0)), k === 0 ? 0.42 : 0.3, k === 3 ? 0.18 : 0.26);
    });
  });
  bass(12, hz(36), 0.5, 1.1);
  bass(13.5, hz(36), 0.28, 0.8);

  /* ── arp (16ths) ────────────────────────── */
  for (let bar = 0; bar < chords.length; bar++) {
    const c = chords[bar];
    const steps = Math.floor(c.d / 0.125);
    for (let s = 0; s < steps; s++) {
      const t = c.t + s * 0.125;
      if (t < 2.0 || (t >= 11.5 && t < 12.0)) continue;
      const idx = [0, 1, 2, 3, 2, 1, 3, 2][s % 8];
      const oct = (s % 8 === 0) ? 12 : 0;
      const v = (s % 4 === 0 ? 0.105 : 0.065) * (t > 12 ? 0.8 : 1);
      pluck(t, hz(c.notes[idx] + 12 + oct), v, (s % 2 ? 0.32 : -0.32));
    }
  }

  /* ── edits ──────────────────────────────── */
  [2.0, 4.5, 7.0, 9.5].forEach((t) => tick(t, 0.12));
  riser(10.9, 12.0, 0.11);
  impact(12.0);
  tick(12.0, 0.16);
  riser(13.9, 14.95, 0.045);

  return ctx.startRendering().then((buf) => {
    // normalise to -1.0 dBFS
    let peak = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    }
    const g = peak > 0 ? 0.891 / peak : 1;
    const ch = [buf.getChannelData(0), buf.getChannelData(1)];
    const n = buf.length;
    const out = new DataView(new ArrayBuffer(44 + n * 4));
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, "RIFF"); out.setUint32(4, 36 + n * 4, true); wr(8, "WAVE");
    wr(12, "fmt "); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
    out.setUint32(24, SR, true); out.setUint32(28, SR * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true);
    wr(36, "data"); out.setUint32(40, n * 4, true);
    let o = 44;
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < 2; c++) {
        const v = Math.max(-1, Math.min(1, ch[c][i] * g));
        out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2;
      }
    }
    const bytes = new Uint8Array(out.buffer);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  });
})()
`;

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });
  const page = await browser.newPage();
  await page.goto("about:blank");
  const b64 = await page.evaluate(PAGE);
  const out = path.resolve(__dirname, "..", "assets", "score.wav");
  fs.writeFileSync(out, Buffer.from(b64, "base64"));
  console.log("wrote", out, (fs.statSync(out).size / 1e6).toFixed(2), "MB");
  await browser.close();
})();
