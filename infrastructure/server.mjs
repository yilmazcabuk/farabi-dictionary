import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { sitemapPaths } from "../application/seo.mjs";
let entries, parts;
export function readEntries() {
  return (entries ??= JSON.parse(
    gunzipSync(readFileSync(process.cwd() + "/public/entries-v1.bin")),
  ));
}
export function sitemapParts() {
  return (parts ??= sitemapPaths(readEntries()));
}
