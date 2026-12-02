const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const start = Number(args.start ?? 0);
const end = Number(args.end ?? 30);
const fps = Number(args.fps ?? 180);
const out = path.resolve(args.out ?? "frames");
const prefix = args.prefix ?? "f";
const quality = Number(args.quality ?? 94);
const width = Number(args.width ?? 1920);
const height = Number(args.height ?? 1080);

fs.mkdirSync(out, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
    args: [
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows",
      "--font-render-hinting=none",
    ],
  });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const file = "file:///" + path.resolve(__dirname, "..", "film.html").replace(/\\/g, "/");
  await page.goto(file, { waitUntil: "load" });
  await page.waitForFunction(() => window.__READY__ === true, { timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  const t0 = Date.now();
  for (let i = start; i < end; i++) {
    const t = i / fps;
    await page.evaluate((tt) => window.seek(tt), t);
    const buf = await page.screenshot({ type: "jpeg", quality, animations: "disabled" });
    const name = `${prefix}_${String(i).padStart(5, "0")}.jpg`;
    fs.writeFileSync(path.join(out, name), buf);
    if (i % 60 === 0) {
      const rate = (i - start + 1) / ((Date.now() - t0) / 1000);
      process.stdout.write(`\r${i}/${end}  ${rate.toFixed(1)} fps  `);
    }
  }
  console.log(`\ndone ${start}-${end} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await browser.close();
})();
