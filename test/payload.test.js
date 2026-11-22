import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeColor, resolveFormat, wifiPayload } from "../src/payload.js";

test("wifi payload", () => {
  assert.equal(wifiPayload({ ssid: "Home", password: "pw123" }), "WIFI:T:WPA;S:Home;P:pw123;;");
  assert.equal(wifiPayload({ ssid: "Open", security: "nopass" }), "WIFI:T:nopass;S:Open;;");
  assert.equal(wifiPayload({ ssid: "My;Net", password: "a:b", hidden: true }), "WIFI:T:WPA;S:My\\;Net;P:a\\:b;H:true;;");
  assert.throws(() => wifiPayload({ ssid: "" }));
  assert.throws(() => wifiPayload({ ssid: "x", security: "bad" }));
});

test("format resolution", () => {
  assert.equal(resolveFormat(undefined), "terminal");
  assert.equal(resolveFormat("a.PNG"), "png");
  assert.equal(resolveFormat("a.svg"), "svg");
  assert.throws(() => resolveFormat("a.jpg"));
});

test("color validation", () => {
  assert.equal(normalizeColor("fff", "dark"), "#fff");
  assert.equal(normalizeColor("#1d4ed8", "dark"), "#1d4ed8");
  assert.throws(() => normalizeColor("red", "dark"));
});
