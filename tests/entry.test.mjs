import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  createDictionary,
  connections,
  related,
} from "../domain/dictionary.mjs";
import { entrySlice, readerSlice } from "../application/entrySlice.mjs";
const read = (name) =>
  JSON.parse(gunzipSync(readFileSync("public/" + name + "-v1.bin")));
const dict = createDictionary(read("entries"), read("relations"));
test("legacy IDs resolve to a compact entry without the full dictionary", () => {
  const record = entrySlice(dict, 26328);
  assert.equal(record.entries[26328][0], "gün batımı");
  assert.ok(JSON.stringify(record).length < 2000);
  assert.equal(entrySlice(dict, 99999), null);
});
test("direct word pages carry the same references, senses and links as search", () => {
  for (const word of [
    "güzel",
    "gökyüzü",
    "hızlı",
    "gün batımı",
    "deniz",
    "ak",
    "kâr",
    "kar",
    "abstre",
    "züyuf akçe",
    "19 Mayıs",
  ]) {
    const id = dict.lookup.get(word);
    const slice = readerSlice(JSON.parse(JSON.stringify(entrySlice(dict, id))));
    assert.deepEqual(slice.entries[id], dict.entries[id]);
    assert.deepEqual(connections(slice, id), connections(dict, id));
    for (const group of connections(slice, id))
      for (const edge of group) {
        assert.equal(slice.entries[edge.id][0], dict.entries[edge.id][0]);
        if (edge.source) {
          const [x, n] = edge.source;
          assert.equal(slice.entries[x][2][n], dict.entries[x][2][n]);
        }
      }
    assert.deepEqual(
      slice.neighbors.phrases,
      related(dict, id).phrases.slice(0, 8),
    );
    for (const target of slice.neighbors.near)
      assert.equal(slice.entries[target][0], dict.entries[target][0]);
  }
});

import { singleEntry } from "../infrastructure/server.mjs";
test("direct reader includes only the matching sentence or null", () => {
  const record = singleEntry(26328);
  const [text, a, b] = record.example;
  assert.equal(text.slice(a, b), "gün batımı");
  assert.equal(singleEntry(72854).example, null);
  assert.equal(singleEntry(99999), null);
});
