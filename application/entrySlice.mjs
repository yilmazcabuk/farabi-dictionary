import { related } from "../domain/dictionary.mjs";

// Serialize one definition, just the labels needed for links, and cited senses.
export function entrySlice(dict, id) {
  const current = dict.entries[id];
  if (!current) return null;
  const { near, phrases } = related(dict, id);
  const group = dict.relations[id] ?? {};
  const entries = { [id]: current };
  const refs = [];
  function include(i) {
    if (entries[i]) return;
    const [name, page, defs] = dict.entries[i];
    entries[i] = [name, page, defs.length ? [defs[0]] : []];
  }
  for (const i of [...near, ...phrases.slice(0, 7)]) include(i);
  for (const [target, [, source]] of Object.entries(group)) {
    include(Number(target));
    if (source) {
      const [i, n] = source;
      include(i);
      if (i !== id) entries[i][2][n] = dict.entries[i][2][n];
    }
  }
  for (const sense of current[2]) {
    const word = sense.match(/^Bkz\. (.+?)\.?$/)?.[1];
    const i = dict.lookup.get(word);
    if (i != null) {
      include(i);
      refs.push([word, i]);
    }
  }
  return {
    id,
    entries,
    refs,
    relations: { [id]: group },
    neighbors: { near, phrases: phrases.slice(0, 8) },
  };
}
export function readerSlice(data) {
  return { ...data, lookup: new Map(data.refs) };
}
