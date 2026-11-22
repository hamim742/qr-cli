/** Escape special characters for the WIFI: QR format. */
const esc = (s) => String(s).replace(/([\;,:"])/g, "\\$1");

export function wifiPayload({ ssid, password = "", security = "WPA", hidden = false }) {
  if (!ssid) throw new Error("WiFi name (SSID) is required");
  const type = String(security).toUpperCase();
  if (!["WPA", "WEP", "NOPASS"].includes(type)) {
    throw new Error("--security must be WPA, WEP or nopass");
  }
  const t = type === "NOPASS" || !password ? "nopass" : type;
  const p = t === "nopass" ? "" : `P:${esc(password)};`;
  return `WIFI:T:${t};S:${esc(ssid)};${p}${hidden ? "H:true;" : ""};`;
}

export function resolveFormat(output, explicit) {
  if (explicit) {
    if (!["png", "svg", "terminal"].includes(explicit)) {
      throw new Error("--format must be png, svg or terminal");
    }
    return explicit;
  }
  if (!output) return "terminal";
  const ext = output.toLowerCase().split(".").pop();
  if (ext === "svg") return "svg";
  if (ext === "png") return "png";
  throw new Error("Output file must end with .png or .svg");
}

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
export function normalizeColor(value, name) {
  if (!HEX.test(value)) throw new Error(`--${name} must be a hex color like #000000`);
  return value.startsWith("#") ? value : `#${value}`;
}
