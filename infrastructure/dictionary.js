import { createDictionary } from "../domain/dictionary.mjs";
async function fetchData(name) {
  const response = await fetch("/" + name + "-v1.bin");
  if (!response.ok) throw Error(name);
  return new Response(
    response.body.pipeThrough(new DecompressionStream("gzip")),
  ).json();
}
// Spend at most a few milliseconds per idle slice. A query can finish the
// same index synchronously if it arrives before the last scheduled batch.
function warmIndex(dict) {
  if (!globalThis.requestIdleCallback) return dict;
  function next(deadline) {
    const start = performance.now();
    do {
      if (dict.prepareDefinitions(1024)) return;
    } while (deadline.timeRemaining() > 2 && performance.now() - start < 5);
    requestIdleCallback(next, { timeout: 200 });
  }
  requestIdleCallback(next, { timeout: 300 });
  return dict;
}
let loading;
export function load() {
  return (loading ??= Promise.all([
    fetchData("entries"),
    fetchData("relations"),
  ])
    .then(([entries, relations]) => createDictionary(entries, relations))
    .then(warmIndex)
    .catch((e) => {
      loading = null;
      throw e;
    }));
}

export async function loadEntry(id) {
  const response = await fetch("/entry/" + id);
  if (!response.ok) throw Error("Entry unavailable");
  const data = await response.json();
  if (data.id !== id) throw Error("Unexpected entry");
  return data;
}

let examples;
// Only needed for in-app navigation without a server-rendered record.
export async function loadExample(id) {
  examples ??= fetchData("examples").catch((error) => {
    examples = null;
    throw error;
  });
  return (await examples)[id] ?? null;
}
