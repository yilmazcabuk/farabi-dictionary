import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  createDictionary,
  connections,
  fold,
  dailyWord,
  savedWords,
} from "../domain/dictionary.mjs";
import { begin, review } from "../domain/review.mjs";
import { parseRoute, queryLink } from "../application/routes.mjs";
import { selectPage, destination } from "../application/selectPage.mjs";
const data = (name) =>
  JSON.parse(gunzipSync(readFileSync("public/" + name + "-v1.bin")));
const d = createDictionary(data("entries"), data("relations"));
const find = (w) => d.lookup.get(w);
test("all definitions and daily selections resolve", () => {
  assert.equal(d.entries.length, 72855);
  assert.equal(
    d.entries.reduce((n, x) => n + x[2].length, 0),
    98076,
  );
  const days = JSON.parse(readFileSync("domain/daily.json"));
  for (let i = 0; i < days.length; i++)
    assert.ok(d.entries[dailyWord(d, days, new Date(2026, 11, 14 + i))][2][0]);
});
test("Turkish spelling and exact ranking", () => {
  assert.equal(fold("IŞIK"), "isik");
  for (const w of ["kar", "kâr", "gökyüzü"])
    assert.equal(d.search(w, "q")[0], find(w));
  assert.equal(d.search("gokyuzu", "q")[0], find("gökyüzü"));
});
test("whole word phrase and definition searches", () => {
  assert.equal(d.search("deniz", "p").length, 64);
  assert.deepEqual(
    d.search("mevsim rüzgârı", "d"),
    ["imbat", "meltem"].map(find),
  );
});
test("all relationships have matching reverse edges and valid citations", () => {
  let count = 0;
  for (const [id, group] of Object.entries(d.relations)) {
    for (const [target, [kind, ref]] of Object.entries(group)) {
      assert.equal(d.relations[target][id][0], kind);
      if (ref) assert.ok(d.entries[ref[0]][2][ref[1]]);
      count++;
    }
  }
  assert.equal(count, 46780 + 2 * 128);
  assert.ok(
    connections(d, find("hızlı"))[0].some((x) => x.id === find("yavaş")),
  );
});
test("legacy routes, spelling suggestions, enter and saved word order", () => {
  assert.equal(selectPage(d, parseRoute("#w/" + find("kar"))).id, find("kar"));
  assert.equal(
    selectPage(d, parseRoute(queryLink("t", "güzel"))).id,
    find("güzel"),
  );
  const page = selectPage(d, parseRoute("#q/gokyuzu"));
  assert.equal(destination(d, "q", page, -1), "#w/" + find("gökyüzü"));
  assert.ok(
    selectPage(d, parseRoute("#q/gokyuzuu")).suggestions.includes(
      find("gökyüzü"),
    ),
  );
  assert.deepEqual(savedWords(d, [find("hızlı"), find("ak")], "", "new"), [
    find("ak"),
    find("hızlı"),
  ]);
});
test("review queues only missed cards", () => {
  let s = begin([1, 2]);
  for (const a of ["show", "retry", "show", "know", "again"]) s = review(s, a);
  assert.deepEqual(s, begin([1]));
});
test("domain and application run without UI, browser or storage imports", () => {
  for (const layer of ["domain", "application"])
    for (const file of readdirSync(layer).filter((f) => f.endsWith(".mjs"))) {
      const src = readFileSync(layer + "/" + file, "utf8");
      assert.doesNotMatch(
        src,
        /\b(window|document|localStorage|fetch|react)\b|infrastructure\/|components\//,
      );
      if (layer === "domain") assert.doesNotMatch(src, /application\//);
    }
});
test("folding preserves the original Turkish normalization across the complete PDF", () => {
  const reference = (s) =>
    s
      .trim()
      .replace(/\s+/g, " ")
      .toLocaleLowerCase("tr")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replaceAll("ı", "i")
      .replaceAll("’", "'");
  for (const [word, , defs] of d.entries)
    for (const t of [word, ...defs]) assert.equal(fold(t), reference(t), t);
  for (const word of [
    "İSTANBUL",
    "IŞIK",
    "î",
    "İ  i",
    "a\u0302",
    "sür’atli",
    "A\nB",
  ])
    assert.equal(fold(word), reference(word));
});
test("letter buckets preserve the distinction between Turkish I and İ", () => {
  for (const letter of "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ") {
    const expected = d.ids.filter((i) =>
      d.entries[i][0].toLocaleUpperCase("tr").startsWith(letter),
    );
    assert.deepEqual(d.byLetter(letter), expected);
  }
});
test("incremental searches preserve ranking after additions, backspacing and spelling changes", () => {
  for (const t of [
    "d",
    "de",
    "den",
    "deniz",
    "de",
    "deniz a",
    "ka",
    "kar",
    "kâr",
    "kar",
    "kara",
    "ı",
    "i",
    "İ",
    "ış",
    "ışık",
  ]) {
    const key = fold(t);
    const score = (i) =>
      d.keys[i] === key
        ? d.entries[i][0].toLocaleLowerCase("tr") === t.toLocaleLowerCase("tr")
          ? 0
          : 1
        : d.keys[i].startsWith(key)
          ? 2
          : 3;
    const expected = d.ids
      .filter((i) => d.keys[i].includes(key))
      .sort((a, b) => score(a) - score(b));
    assert.deepEqual(d.search(t, "q"), expected);
  }
});
test("interrupted definition indexing returns complete results", () => {
  const tiny = createDictionary(
    [
      ["a", 1, ["Dünya"]],
      ["b", 2, ["Dün", "DÜNYA"]],
      ["c", 3, ["şehir"]],
    ],
    {},
  );
  assert.equal(tiny.prepareDefinitions(1), false);
  assert.deepEqual(tiny.search("dun", "d"), [0, 1]);
  assert.deepEqual(tiny.search("dunya", "d"), [0, 1]);
  assert.deepEqual(tiny.search("şehir", "d"), [2]);
  assert.equal(tiny.prepareDefinitions(10), true);
});
import {
  synonyms,
  antonyms,
  comparisonSenses,
  pairSenses,
} from "../domain/thesaurus.mjs";
test("attested sentences have complete matches and valid entry IDs", () => {
  const examples = data("examples");
  assert.equal(Object.keys(examples).length, 22221);
  assert.equal(examples[find("züyuf akçe")], undefined);
  for (const [id, [text, start, end]] of Object.entries(examples)) {
    const word = d.entries[id][0].toLocaleLowerCase("tr");
    const match = text.slice(start, end).toLocaleLowerCase("tr");
    assert.match(text, /[.!?]$/);
    assert.ok(start >= 0 && end > start && end <= text.length);
    assert.doesNotMatch(text[start - 1] ?? "", /\p{L}/u);
    assert.doesNotMatch(text[end] ?? "", /\p{L}/u);
    assert.ok(
      match === word ||
        match.startsWith(word + "lar") ||
        match.startsWith(word + "ler") ||
        (/m[ae]k$/.test(word) &&
          match.startsWith(word.slice(0, -3).replace(/[ae]$/, ""))),
      word + " / " + match,
    );
  }
});
test("editorial pairs resolve in both directions with the selected senses", () => {
  for (const [kind, pairs] of [antonyms, synonyms].entries()) {
    for (const [a, b] of pairs) {
      assert.equal(d.relations[find(a)][find(b)][0], kind);
      assert.equal(d.relations[find(b)][find(a)][0], kind);
    }
  }
  for (const [a, b] of pairSenses) {
    const [first, second] = comparisonSenses(a, b);
    assert.ok(d.entries[find(a)][2][first], a);
    assert.ok(d.entries[find(b)][2][second], b);
    assert.deepEqual(comparisonSenses(b, a), [second, first]);
    assert.ok(d.relations[find(a)][find(b)], a + " " + b);
  }
  assert.deepEqual(comparisonSenses("ağır", "yavaş"), [8, 0]);
});
