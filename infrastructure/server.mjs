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
import { createDictionary } from "../domain/dictionary.mjs";
import { entrySlice } from "../application/entrySlice.mjs";
let dictionary, examples;
export function singleEntry(id) {
  dictionary ??= createDictionary(
    readEntries(),
    JSON.parse(
      gunzipSync(readFileSync(process.cwd() + "/public/relations-v1.bin")),
    ),
  );
  const entry = entrySlice(dictionary, id);
  if (!entry) return null;
  examples ??= JSON.parse(
    gunzipSync(readFileSync(process.cwd() + "/public/examples-v1.bin")),
  );
  return { ...entry, example: examples[id] ?? null };
}
