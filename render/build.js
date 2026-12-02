const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p));
const font = read("assets/roboto-flex.woff2").toString("base64");
const logo = read("assets/logo.png").toString("base64");

let html = read("src/anim.html").toString("utf8");
let css = read("src/anim.css").toString("utf8");
let js = read("src/anim.js").toString("utf8");

const fontUri = `data:font/woff2;base64,${font}`;
const logoUri = `data:image/png;base64,${logo}`;

css = css.replaceAll("__FONT__", fontUri).replaceAll("__LOGO__", logoUri);
html = html.replace("__CSS__", () => css).replace("__JS__", () => js).replaceAll("__LOGO__", logoUri);

const out = path.join(root, "film.html");
fs.writeFileSync(out, html);
console.log("wrote", out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
