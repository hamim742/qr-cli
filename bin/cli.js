#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import QRCode from "qrcode";
import { normalizeColor, resolveFormat, wifiPayload } from "../src/payload.js";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (code) => (s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : s);
const green = c(32), red = c(31), dim = c(2), bold = c(1);

const HELP = `
${bold("qrgen")} - make QR codes from your terminal

${bold("Usage")}
  npx qrgen-cli <text or url> [options]
  npx qrgen-cli --wifi <name> --password <pass>

${bold("Options")}
  -o, --output <file>    Save to a .png or .svg file (default: print in terminal)
  -s, --size <px>        Image width in pixels for PNG (default: 512)
  -m, --margin <n>       Quiet-zone size in modules (default: 2)
      --dark <hex>       Dark color (default: #000000)
      --light <hex>      Light color (default: #ffffff)
  -e, --level <L|M|Q|H>  Error correction level (default: M)
      --wifi <name>      Make a WiFi-join QR code
      --password <pass>  WiFi password
      --security <type>  WPA (default), WEP or nopass
      --hidden           WiFi network is hidden
  -h, --help             Show help
  -v, --version          Show version

${bold("Examples")}
  npx qrgen-cli https://example.com
  npx qrgen-cli "Hello" -o hello.png
  npx qrgen-cli https://example.com -o site.svg --dark "#1d4ed8"
  npx qrgen-cli --wifi "Home WiFi" --password "secret123" -o wifi.png
`;

function fail(msg) {
  console.error(red(`✖ ${msg}`));
  process.exit(1);
}

let parsed;
try {
  parsed = parseArgs({
    allowPositionals: true,
    options: {
      output: { type: "string", short: "o" },
      size: { type: "string", short: "s", default: "512" },
      margin: { type: "string", short: "m", default: "2" },
      dark: { type: "string", default: "#000000" },
      light: { type: "string", default: "#ffffff" },
      level: { type: "string", short: "e", default: "M" },
      format: { type: "string" },
      wifi: { type: "string" },
      password: { type: "string" },
      security: { type: "string", default: "WPA" },
      hidden: { type: "boolean", default: false },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });
} catch (e) {
  fail(e.message.split(". ")[0]);
}

const { values: v, positionals } = parsed;
if (v.help) { console.log(HELP); process.exit(0); }
if (v.version) { console.log(pkg.version); process.exit(0); }

let text;
try {
  if (v.wifi !== undefined) {
    text = wifiPayload({ ssid: v.wifi, password: v.password, security: v.security, hidden: v.hidden });
  } else {
    text = positionals.join(" ");
  }
} catch (e) {
  fail(e.message);
}
if (!text) { console.log(HELP); process.exit(1); }

const size = Number(v.size);
const margin = Number(v.margin);
if (!Number.isInteger(size) || size < 64 || size > 4096) fail("--size must be 64-4096");
if (!Number.isInteger(margin) || margin < 0 || margin > 20) fail("--margin must be 0-20");
const level = v.level.toUpperCase();
if (!["L", "M", "Q", "H"].includes(level)) fail("--level must be L, M, Q or H");

try {
  const format = resolveFormat(v.output, v.format);
  const color = { dark: normalizeColor(v.dark, "dark"), light: normalizeColor(v.light, "light") };
  const base = { errorCorrectionLevel: level, margin, color };

  if (format === "terminal") {
    const qr = await QRCode.toString(text, { type: "terminal", small: true, errorCorrectionLevel: level });
    console.log("\n" + qr);
  } else {
    if (!v.output) fail("--output is required with --format png/svg");
    if (format === "svg") {
      const { writeFile } = await import("node:fs/promises");
      await writeFile(v.output, await QRCode.toString(text, { ...base, type: "svg", width: size }));
    } else {
      await QRCode.toFile(v.output, text, { ...base, width: size });
    }
    console.log(green(`✔ Saved ${bold(v.output)}`) + dim(` (${format.toUpperCase()}, ${text.length} chars)`));
  }
} catch (e) {
  if (/too big|data/i.test(e.message)) fail("Text is too long for a QR code. Shorten it or lower --level.");
  fail(e.message);
}
