import { useMemo, useState, useRef } from "react";
import { wordPath } from "../application/seo.mjs";
import { related } from "../domain/dictionary.mjs";
import { queryLink } from "../application/routes.mjs";
import { Save, useReader, Bar, Chips, Icon, play } from "./Shared";
import { Relations } from "./Thesaurus";
export default function Entry({ id }) {
  const { dict, preview, wordLink } = useReader(),
    [word, page, defs] = dict.entries[id];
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
            <Icon path="M9 9h12v12H9zM5 15H3V3h12v2" />
            {status}
          </button>
          <Save id={id} label />
        </div>
        <h1 className="headword">{word}</h1>
        <div className="reading">
          <Relations id={id} />
          <ol ref={list}>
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
