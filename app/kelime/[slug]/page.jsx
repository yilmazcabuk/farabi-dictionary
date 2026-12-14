import { notFound } from "next/navigation";
import { readEntries, singleEntry } from "../../../infrastructure/server.mjs";
import {
  origin,
  metadata,
  dictionaryName,
  isPublic,
} from "../../../infrastructure/site.mjs";
import { resolveEntry, wordPath } from "../../../application/seo.mjs";
import Client from "../../Client";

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
  const { id, word, definitions } = await getWord(params);
  const entries = readEntries();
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
      <Client
        initial={singleEntry(id)}
        preview={{ publicLinks: isPublic, count: entries.length }}
      />
    </div>
  );
}
