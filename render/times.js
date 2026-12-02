const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const out = path.resolve(args.out ?? "stills");
const times = (args.times ?? "0,1,2,3,4,5,6,7,8,9,10,11,12,13,14").split(",").map(Number);
const width = Number(args.width ?? 1920);
const height = Number(args.height ?? 1080);
fs.mkdirSync(out, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
    args: ["--hide-scrollbars", "--force-device-scale-factor=1", "--font-render-hinting=none"],
  });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const file = "file:///" + path.resolve(__dirname, "..", "film.html").replace(/\\/g, "/");
  await page.goto(file, { waitUntil: "load" });
  await page.waitForFunction(() => window.__READY__ === true, { timeout: 30000 });
  for (const t of times) {
    await page.evaluate((tt) => window.seek(tt), t);
    const name = `t_${String(Math.round(t * 1000)).padStart(5, "0")}.png`;
    await page.screenshot({ path: path.join(out, name), animations: "disabled" });
    console.log("t=" + t, name);
  }
  await browser.close();
})();
