import { fold, closeWord } from "../domain/dictionary.mjs";
import { queryLink, link } from "./routes.mjs";
export function selectPage(dict, route) {
  const { library, id, scope, letter } = route,
    t = route.query.trim();
  if (!dict) return { name: "loading" };
  if (library) return { name: "library" };
  if (id != null && dict.entries[id]) return { name: "entry", id };
  if (letter)
    return {
      name: "results",
      ids: dict.byLetter(letter),
      suggestions: [],
    };
  if (!t) return { name: scope === "t" ? "thesaurus" : "home" };
  const key = fold(t),
    ids = dict.search(t, scope),
    exact = dict.keys[ids[0]] === key;
  if (scope === "t" && exact)
    return {
      name: "thesaurus",
      id: ids[0],
      similar: ids
        .filter(
          (i) =>
            i !== ids[0] && dict.keys[i].startsWith(key) && dict.relations[i],
        )
        .slice(0, 6),
    };
  const suggestions =
    ids.length ||
    !["t", "q"].includes(scope) ||
    key.length < 3 ||
    key.length >= 30
      ? []
      : dict.ids
          .filter(
            (i) =>
              Math.abs(dict.keys[i].length - key.length) <= 1 &&
              closeWord(dict.keys[i], key),
          )
          .slice(0, 8);
  return { name: "results", ids, exact, suggestions };
}
export function destination(dict, scope, page, cursor) {
  const id =
    page.ids?.[cursor >= 0 ? cursor : page.exact && scope !== "d" ? 0 : -1];
  return id == null
    ? null
    : scope === "t"
      ? queryLink("t", dict.entries[id][0])
      : link(id);
}
