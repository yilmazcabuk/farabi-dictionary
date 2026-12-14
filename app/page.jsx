import { readEntries } from "../infrastructure/server.mjs";
import {
  dictionaryName,
  metadata as pageMetadata,
  isPublic,
} from "../infrastructure/site.mjs";

export const metadata = pageMetadata(
  dictionaryName,
  "Farabi Büyük Türkçe Sözlük’te 72.855 kelime ve deyimin anlamlarını arayın. Eş ve zıt anlamlıları keşfedin, kelime kartlarıyla çalışın.",
  "/",
);
import pool from "../domain/daily.json";
import Client from "./Client";

// Only daily and discovery entries are needed to render the home page.
export default function Page() {
  const entries = readEntries();
  const ids = new Map(entries.map(([word], id) => [word, id]));
  const pick = (word) => {
    const id = ids.get(word),
      defs = entries[id][2];
    return [id, word, defs[0], defs.length];
  };
  const preview = {
    publicLinks: isPublic,
    missing: entries.flatMap((entry, id) => (entry[2].length ? [] : [id])),
    count: entries.length,
    days: pool.map(pick),
    tiles: ["meltem", "gün batımı", "pusula"].map(pick),
    date: new Date().toISOString().slice(0, 10),
  };
  return <Client preview={preview} />;
}
