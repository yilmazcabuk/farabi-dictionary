import { supplement } from "./thesaurus.mjs";
const unicodeFold = (s) =>
  s
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i")
    .replaceAll("’", "'");

// Fast path for the PDF's Latin text. Zero denotes a character requiring
// full Unicode normalization. Only printable ASCII is sent to the decoder.
const ascii = new Uint8Array(384);
for (let code = 33; code < ascii.length; code++) {
  const normalized = unicodeFold(String.fromCharCode(code));
  if (/^[!-~]$/.test(normalized)) ascii[code] = normalized.charCodeAt(0);
}
ascii[32] = 32;
const decoder = new TextDecoder();
const scratch = new Uint8Array(1024);
export function fold(text) {
  if (text.length > scratch.length) return unicodeFold(text);
  for (let i = 0; i < text.length; i++) {
    const value = ascii[text.charCodeAt(i)];
    if (
      !value ||
      (value === 32 && (!i || i === text.length - 1 || scratch[i - 1] === 32))
    )
      return unicodeFold(text);
    scratch[i] = value;
  }
  return decoder.decode(scratch.subarray(0, text.length));
}

export function closeWord(a, b) {
  let j = 0;
  while (j < a.length && a[j] === b[j]) j++;
  return (
    a.slice(j + 1) === b.slice(j) ||
    a.slice(j) === b.slice(j + 1) ||
    a.slice(j + 1) === b.slice(j + 1) ||
    (a[j] === b[j + 1] &&
      a[j + 1] === b[j] &&
      a.slice(j + 2) === b.slice(j + 2))
  );
}

export function createDictionary(entries, relations) {
  const ids = [],
    keys = [],
    lookup = new Map(),
    phrases = [],
    initials = new Map();
  const upper = new Map();
  for (let i = 0; i < entries.length; i++) {
    const word = entries[i][0],
      key = fold(word);
    ids.push(i);
    keys.push(key);
    lookup.set(word, i);
    if (key.includes(" ")) phrases.push(i);
    const first = word[0];
    if (!upper.has(first)) upper.set(first, first.toLocaleUpperCase("tr"));
    const initial = upper.get(first);
    if (!initials.has(initial)) initials.set(initial, []);
    initials.get(initial).push(i);
  }
  function byLetter(letter) {
    if (letter.length === 1) return initials.get(letter) ?? [];
    return ids.filter((i) =>
      entries[i][0].toLocaleUpperCase("tr").startsWith(letter),
    );
  }
  const meanings = [];
  function prepareDefinitions(count = entries.length) {
    const end = Math.min(entries.length, meanings.length + count);
    while (meanings.length < end)
      meanings.push(entries[meanings.length][2].map(fold).join("\n"));
    return meanings.length === entries.length;
  }
  // Only retain the last candidate set per mode. Its original order matters for ranking.
  let lastWords, lastDefinitions;
  function search(t, scope) {
    const key = fold(t);
    if (scope === "p") {
      const needle = " " + key + " ";
      return phrases.filter(
        (i) => keys[i].includes(key) && (" " + keys[i] + " ").includes(needle),
      );
    }
    if (scope === "d") {
      prepareDefinitions();
      const base =
        lastDefinitions && key.startsWith(lastDefinitions.key)
          ? lastDefinitions.ids
          : ids;
      const found = base.filter((i) => meanings[i].includes(key));
      lastDefinitions = { key, ids: found };
      return found;
    }
    const base =
      lastWords && key.startsWith(lastWords.key) ? lastWords.ids : ids;
    const exact = [],
      prefix = [],
      contains = [],
      found = [];
    base.forEach((i) => {
      const k = keys[i];
      if (!k.includes(key)) return;
      found.push(i);
      if (k === key) exact.push(i);
      else if (k.startsWith(key)) prefix.push(i);
      else contains.push(i);
    });
    lastWords = { key, ids: found };
    exact.sort(
      (i, j) =>
        Number(
          entries[j][0].toLocaleLowerCase("tr") === t.toLocaleLowerCase("tr"),
        ) -
        Number(
          entries[i][0].toLocaleLowerCase("tr") === t.toLocaleLowerCase("tr"),
        ),
    );
    return exact.concat(prefix, contains);
  }

  return {
    entries,
    relations: supplement(relations,lookup),
    ids,
    keys,
    lookup,
    search,
    byLetter,
    prepareDefinitions,
  };
}
export function connections(dict, id) {
  const groups = [[], [], [], [], []];
  for (const [target, [kind, source]] of Object.entries(
    dict.relations[id] ?? {},
  ))
    groups[kind].push({ id: Number(target), source });
  return groups;
}
export function savedWords(dict, saved, query, order) {
  const key = fold(query);
  const matches = saved.filter((i) => dict.keys[i]?.includes(key));
  if (order === "new") matches.reverse();
  if (order === "az")
    matches.sort((a, b) =>
      dict.entries[a][0].localeCompare(dict.entries[b][0], "tr"),
    );
  return matches;
}
export function dailyWord(dict, pool, date) {
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000,
  );
  return dict.lookup.get(
    pool[(((day - 20801) % pool.length) + pool.length) % pool.length],
  );
}
export function related(dict, id) {
  const phrases = dict.search(dict.entries[id][0], "p").filter((i) => i !== id);
  return {
    phrases,
    near: dict.ids.slice(Math.max(id - 3, 0), id + 4).filter((i) => i !== id),
  };
}
