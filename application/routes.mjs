export const link = (id) => "#w/" + id;
export const queryLink = (scope, q) =>
  "#" + scope + "/" + encodeURIComponent(q);
export function parseRoute(hash) {
  let [kind, ...parts] = hash.slice(1).split("/");
  let value;
  try {
    value = decodeURIComponent(parts.join("/"));
  } catch {
    return parseRoute("");
  }
  const scope = ["t", "q", "p", "d"].includes(kind) ? kind : "q";
  return {
    scope,
    query: kind === scope ? value : "",
    id: kind === "w" && /^\d+$/.test(value) ? Number(value) : null,
    letter: kind === "l" ? value : "",
    library: kind === "saved",
  };
}
