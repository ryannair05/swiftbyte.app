import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

import { mirrorOf } from "../scripts/sync-mirror.mjs";

const root = process.cwd();
const read = (file) => readFile(path.join(root, file), "utf8");

async function htmlFiles(dir = "") {
  const out = [];
  for (const entry of await readdir(path.join(root, dir), { withFileTypes: true })) {
    if (entry.name.startsWith(".") || ["node_modules", "Claude outputs", "scripts", "docs", "tests"].includes(entry.name)) continue;
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(rel)));
    else if (entry.name.endsWith(".html")) out.push(rel);
  }
  return out;
}

test("the /meetandeat/ mirror is index.html with its own canonical URL", async () => {
  assert.equal(await read("meetandeat/index.html"), mirrorOf(await read("index.html")), "run node scripts/sync-mirror.mjs");
});

test("every local asset a page references exists", async () => {
  const missing = [];
  for (const page of await htmlFiles()) {
    const html = await read(page);
    const refs = [...html.matchAll(/(?:src|href|poster)="(\/[^"#?]*)/g)].map((m) => m[1]);
    for (const ref of refs) {
      if (ref === "/" || ref.endsWith("/")) continue;
      try {
        await access(path.join(root, decodeURIComponent(ref)));
      } catch {
        missing.push(`${page}: ${ref}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});

test("poster QR codes keep working: /download.html tags each poster and redirects by platform", async () => {
  const html = await read("download.html");
  assert.match(html, /get\("p"\)/);
  assert.match(html, /utm_campaign=/);
  assert.match(html, /poster_scan/);
  assert.match(html, /G-ZE55755C93/);
  assert.match(html, /mainSiteUrl \+ "#get"/);
  const site = await read("site.js");
  assert.match(site, /location\.hash === "#get"/, "desktops sent to /#get must get the scan panel");
  assert.match(site, /a\[href="\/download\.html"\]/);
});

test("analytics runs on every page except the dispatcher and the download redirect", async () => {
  for (const page of await htmlFiles()) {
    const html = await read(page);
    const hasAnalytics = html.includes('src="/analytics.js"');
    if (page === "download.html" || page === path.join("meetandeat", "open", "index.html")) {
      assert.equal(hasAnalytics, false, page);
    } else {
      assert.equal(hasAnalytics, true, page);
    }
  }
});

test("pages with a strict CSP use no inline styles or inline scripts", async () => {
  for (const page of await htmlFiles()) {
    const html = await read(page);
    if (!html.includes("Content-Security-Policy")) continue;
    assert.doesNotMatch(html, /\sstyle="/, page);
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/, page);
  }
});
