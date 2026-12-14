import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  wordPath,
  resolveEntry,
  sitemapPaths,
  xmlMap,
} from "../application/seo.mjs";
const entries = JSON.parse(gunzipSync(readFileSync("public/entries-v1.bin")));
test("Only defined headwords have a canonical and reversible URL", () => {
  const urls = new Set();
  for (const [id, [word, , defs]] of entries.entries()) {
    const url = wordPath(id, word);
    assert.match(url, /^\/kelime\/[a-z0-9-]+$/);
    const resolved = resolveEntry(entries, url.slice(8));
    if (!defs.length) {
      assert.equal(resolved, null);
      continue;
    }
    assert.equal(resolved.id, id);
    urls.add(url);
  }
  assert.equal(urls.size, 72840);
  assert.equal(resolveEntry(entries, "wrong-25137"), null);
  assert.equal(resolveEntry(entries, "gokyuzu-25137").word, "gökyüzü");
});
test("Sitemap files include each indexable URL once, with no hash routes", () => {
  const parts = sitemapPaths(entries);
  assert.equal(parts.length, 3);
  assert.ok(parts.every((part) => part.length <= 25000));
  assert.equal(new Set(parts.flat()).size, 72841);
  assert.equal(parts[0][0], "/");
  const xml = xmlMap(parts[0], "https://farabi-dictionary.vercel.app");
  assert.ok(!xml.includes("#"));
  assert.ok(xml.includes("<loc>https://farabi-dictionary.vercel.app/</loc>"));
});
