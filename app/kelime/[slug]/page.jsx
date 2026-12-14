import { notFound } from "next/navigation";
import { readEntries } from "../../../infrastructure/server.mjs";
import {
  origin,
  metadata,
  dictionaryName,
  isPublic,
} from "../../../infrastructure/site.mjs";
import { resolveEntry, wordPath } from "../../../application/seo.mjs";
import { link, queryLink } from "../../../application/routes.mjs";
import "./word.css";

// Render common entry points at build time. Vercel caches the rest on demand.
export function generateStaticParams() {
  const wanted = new Set(["gökyüzü", "meltem", "pusula", "gün batımı"]);
  return readEntries().flatMap(([word], id) =>
    wanted.has(word) ? [{ slug: wordPath(id, word).split("/").pop() }] : [],
  );
}
async function getWord(params) {
  const { slug } = await params;
  const entry = resolveEntry(readEntries(), slug);
  if (!entry) notFound();
  return entry;
}
export async function generateMetadata({ params }) {
  const { id, word, definitions } = await getWord(params);
  const summary = definitions[0];
  return metadata(
    word + " ne demek? | Farabi",
    word +
      " — " +
      (summary.length > 140 ? summary.slice(0, 137) + "…" : summary),
    wordPath(id, word),
  );
}
export default async function Word({ params }) {
  const { id, word, page, definitions } = await getWord(params);
  const entries = readEntries();
  const neighbors = [];
  for (
    let i = Math.max(0, id - 3);
    i <= Math.min(entries.length - 1, id + 3);
    i++
  ) {
    if (i !== id && entries[i][2].length) neighbors.push(i);
  }
  const schema = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: word,
    description: definitions[0],
    url: origin + wordPath(id, word),
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      name: dictionaryName,
      url: origin + "/",
    },
  };
  return (
    <div className="word-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <header>
        <nav>
          <a className="brand" href="/">
            Farabi
          </a>
          <a href="/">Sözlük</a>
          <a href={"/" + queryLink("t", word)}>Eş ve zıt anlam</a>
        </nav>
      </header>
      <main>
        <article className="entry">
          <small>Büyük Türkçe Sözlük · PDF s. {page}</small>
          <h1>{word}</h1>
          <ol>
            {definitions.map((definition, i) => (
              <li key={i}>{definition}</li>
            ))}
          </ol>
          <a className="primary" href={"/" + link(id)}>
            Sözlükte aç
          </a>
        </article>
        <h2>Alfabetik komşular</h2>
        <div className="chips">
          {neighbors.map((n) => (
            <a
              className="chip"
              key={n}
              href={isPublic ? wordPath(n, entries[n][0]) : "/" + link(n)}
            >
              {entries[n][0]}
            </a>
          ))}
        </div>
      </main>
      <footer>
        <a href="/">Farabi · Büyük Türkçe Sözlük</a>
      </footer>
    </div>
  );
}
