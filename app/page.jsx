import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import pool from "../domain/daily.json";
import Client from "./Client";

// Only daily and discovery entries are needed to render the home page.
export default function Page() {
  const entries = JSON.parse(gunzipSync(readFileSync("public/entries-v1.bin")));
  const ids = new Map(entries.map(([word], id) => [word, id]));
  const pick = (word) => {
    const id = ids.get(word),
      defs = entries[id][2];
    return [id, word, defs[0], defs.length];
  };
  const preview = {
    count: entries.length,
    days: pool.map(pick),
    tiles: ["meltem", "gün batımı", "pusula"].map(pick),
    date: new Date().toISOString().slice(0, 10),
  };
  return <Client preview={preview} />;
}
