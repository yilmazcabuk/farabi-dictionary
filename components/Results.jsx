import { useRef, useEffect } from "react";
import { fold } from "../domain/dictionary.mjs";
import { queryLink } from "../application/routes.mjs";
import { useReader, Save, Chips, Bar, play } from "./Shared";
function Highlight({ text, match }) {
  const n = match ? fold(text).indexOf(match) : -1;
  return n < 0 ? (
    text
  ) : (
    <>
      {text.slice(0, n)}
      <mark>{text.slice(n, n + match.length)}</mark>
      {text.slice(n + match.length)}
    </>
  );
}
export function Rows({ ids, cursor }) {
  const { dict, route, wordLink } = useReader(),
    { scope, limit, typing, more } = route;
  const match = fold(route.query),
    defs = scope === "d",
    container = useRef(null),
    last = useRef(0);
  useEffect(() => {
    const start = limit > last.current ? last.current : 0;
    if (!last.current || !typing || start)
      Array.from(
        {
          length: Math.min(
            6,
            Math.max(0, container.current.childElementCount - start),
          ),
        },
        (_, i) => container.current.children[start + i],
      ).forEach((el, j) =>
        play(
          el,
          [
            { opacity: 0.45, transform: "translateY(5px)" },
            { opacity: 1, transform: "none" },
          ],
          22 * j,
        ),
      );
    last.current = limit;
  }, [ids, limit, typing]);
  return (
    <>
      <div id="items" ref={container}>
        {ids.slice(0, limit).map((id, index) => {
          const [word, , meanings] = dict.entries[id];
          const text =
            (defs
              ? meanings.find((x) => fold(x).includes(match))
              : meanings[0]) || "Kaynakta tanım bulunmuyor.";
          return (
            <div
              className={"item row" + (cursor === index ? " point" : "")}
              key={id}
              id={"choice" + index}
            >
              <a href={scope === "t" ? queryLink("t", word) : wordLink(id)}>
                <b>
                  <Highlight text={word} match={defs ? "" : match} />
                </b>
                <span>
                  <Highlight text={text} match={defs ? match : ""} />
                </span>
              </a>
              <Save id={id} />
            </div>
          );
        })}
      </div>
      {limit < ids.length && (
        <button id="more" className="chip" onClick={more}>
          Daha fazla göster
        </button>
      )}
    </>
  );
}
export function Results({ ids, cursor, suggestions }) {
  const { route } = useReader();
  const title = route.letter
    ? route.letter + " harfi"
    : {
        d: "Tanım sonuçları",
        q: "Arama sonuçları",
        t: "Anlam sözlüğü",
        p: "Söz öbekleri",
      }[route.scope];
  return (
    <>
      <Bar>
        {title} <small>({ids.length.toLocaleString("tr")})</small>
      </Bar>
      {ids.length ? (
        <Rows ids={ids} cursor={cursor} />
      ) : (
        <>
          <p>Madde bulunamadı. Başka bir yazım deneyin.</p>
          {suggestions.length > 0 && (
            <>
              <p>Bunu mu demek istediniz?</p>
              <Chips ids={suggestions} th={route.scope === "t"} />
            </>
          )}
        </>
      )}
    </>
  );
}
