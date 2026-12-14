import { fold } from "../domain/dictionary.mjs";

// The ID disambiguates spellings that fold to the same ASCII text.
export function wordPath(id, word) {
  const slug =
    fold(word)
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 85)
      .replace(/^-|-$/g, "") || "madde";
  return "/kelime/" + slug + "-" + id;
}
export function resolveEntry(entries, slug) {
  const match = slug.match(/-(\d+)$/);
  if (!match) return null;
  const id = Number(match[1]),
    entry = entries[id];
  if (!entry?.[2].length || wordPath(id, entry[0]) !== "/kelime/" + slug)
    return null;
  return { id, word: entry[0], page: entry[1], definitions: entry[2] };
}
export function sitemapPaths(entries) {
  const paths = ["/"];
  entries.forEach(([word, , defs], i) => {
    if (defs.length) paths.push(wordPath(i, word));
  });
  const pages = [];
  for (let start = 0; start < paths.length; start += 25000)
    pages.push(paths.slice(start, start + 25000));
  return pages;
}
export function xmlMap(paths, origin, index = false) {
  const root = index ? "sitemapindex" : "urlset",
    item = index ? "sitemap" : "url";
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<' +
    root +
    ' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths
      .map(
        (path) =>
          "<" + item + "><loc>" + origin + path + "</loc></" + item + ">",
      )
      .join("\n") +
    "</" +
    root +
    ">"
  );
}
