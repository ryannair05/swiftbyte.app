// Writes /meetandeat/index.html, the homepage mirror the app's universal-link root opens in a
// browser. It's index.html with its own canonical and og:url. Run after editing index.html:
//   node scripts/sync-mirror.mjs
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

export function mirrorOf(html) {
  const out = html
    .replace('<link rel="canonical" href="https://swiftbyte.app/" />', '<link rel="canonical" href="https://swiftbyte.app/meetandeat/" />')
    .replace('<meta property="og:url" content="https://swiftbyte.app/" />', '<meta property="og:url" content="https://swiftbyte.app/meetandeat/" />');
  if (out === html) throw new Error("index.html no longer has the expected canonical/og:url tags");
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = await readFile(path.join(root, "index.html"), "utf8");
  await writeFile(path.join(root, "meetandeat/index.html"), mirrorOf(html));
  console.log("meetandeat/index.html updated");
}
