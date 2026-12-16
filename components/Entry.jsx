import { CopyIcon } from "@solar-icons/react/linear/copy";
import { useEffect, useMemo, useState, useRef } from "react";
import { wordPath } from "../application/seo.mjs";
import { related } from "../domain/dictionary.mjs";
import { queryLink } from "../application/routes.mjs";
import { Save, useReader, Bar, Chips, play } from "./Shared";
import { Relations } from "./Thesaurus";
export default function Entry({ id, initialExample, loadExample }) {
  const { dict, preview, wordLink } = useReader(),
    [word, page, defs] = dict.entries[id];
  const [loaded, setLoaded] = useState(null);
  useEffect(() => {
    if (initialExample !== undefined) return;
    let cancelled = false;
    loadExample(id)
      .then((value) => {
        if (!cancelled) setLoaded(value);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [id, initialExample, loadExample]);
  const example = initialExample === undefined ? loaded : initialExample;
  const [sentence, start, end] = example ?? [];
  const [status, set] = useState("Kopyala"),
    list = useRef(null);
  const { phrases, near } = useMemo(
    () => dict.neighbors ?? related(dict, id),
    [dict, id],
  );
  async function copy(e) {
    play(e.currentTarget, [{ transform: "scale(.94)" }, { transform: "none" }]);
    try {
      await navigator.clipboard.writeText(
        [
          word,
          ...defs.map((d, j) => j + 1 + ". " + d),
          ...(sentence ? ["Örnek cümle — " + sentence] : []),
          "Farabi, Büyük Türkçe Sözlük, s. " + page,
        ].join("\n"),
      );
      set("Kopyalandı");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(list.current);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      set("Metin seçildi");
    }
  }
  return (
    <>
      <article className="entry">
        <div className="tools">
          <small>
            PDF · s. {page} · {defs.length} anlam
          </small>
          {preview.publicLinks && defs.length > 0 && (
            <a className="action" href={wordPath(id, word)}>
              Kalıcı bağlantı
            </a>
          )}
          <button id="copy" className="action" onClick={copy}>
            <CopyIcon />
            {status}
          </button>
          <Save id={id} label />
        </div>
        <h1 className="headword">{word}</h1>
        <div className="reading">
          <Relations id={id} />
          <div ref={list}>
            {sentence && (
              <div className="usage">
                <span>Örnek cümle</span>
                <p>
                  {sentence.slice(0, start)}
                  <strong>{sentence.slice(start, end)}</strong>
                  {sentence.slice(end)}
                </p>
              </div>
            )}
            <ol>
              {defs.map((text, n) => {
                const ref = text.match(/^Bkz\. (.+?)\.?$/)?.[1],
                  target = dict.lookup.get(ref);
                return (
                  <li key={n}>
                    {target == null ? (
                      text
                    ) : (
                      <>
                        Bkz. <a href={wordLink(target)}>{ref}</a>.
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        {!defs.length && "Kaynakta tanım bulunmuyor."}
      </article>
      <Bar>{phrases.length ? "Söz öbekleri" : "Alfabetik komşular"}</Bar>
      <Chips ids={phrases.length ? phrases.slice(0, 7) : near} />
      {phrases.length > 7 && (
        <a className="action all" href={queryLink("p", word)}>
          Tüm söz öbekleri
        </a>
      )}
    </>
  );
}
