import { connections } from "../domain/dictionary.mjs";
import { queryLink } from "../application/routes.mjs";
import { useReader, Chips, Save } from "./Shared";
const labels = [
  "Zıt anlamlılar",
  "Eş ve yakın anlamlılar",
  "Tanım bağlantıları",
  "Ayrıca bakınız",
  "Tanımdaki karşılıklar",
];
export function Relations({ id, full = false }) {
  const { dict, wordLink } = useReader(),
    groups = connections(dict, id);
  const empty = !groups.some((x) => x.length);
  const indirect = ![0, 1, 4].some((i) => groups[i].length);
  if (!full && empty) return null;
  function badge({ id, source }, kind) {
    const word = dict.entries[id][0];
    const chip = (
      <a
        key={id}
        className="chip"
        href={full ? queryLink("t", word) : wordLink(id)}
      >
        {word}
      </a>
    );
    if (kind !== 2 && kind !== 4) return chip;
    const [i, n] = source;
    const cite = (
      <a className={kind === 4 ? "cite" : ""} href={wordLink(i)}>
        {dict.entries[i][0]} · {n + 1}. anlam
      </a>
    );
    return kind === 4 ? (
      <div key={id} className="gloss">
        {chip}
        {cite}
      </div>
    ) : (
      <div className="evidence" key={id}>
        {chip}
        <span>
          {cite} {dict.entries[i][2][n]}
        </span>
      </div>
    );
  }
  return (
    <div className={"semantic" + (full ? " full" : "")}>
      {empty ? (
        <p>Bu madde için kayıtlı bir anlam ilişkisi yok.</p>
      ) : (
        full &&
        indirect && (
          <p>Bu madde için eş veya zıt anlamlı bir kelime belirtilmemiş.</p>
        )
      )}
      {[1, 0, 4, 3]
        .filter((k) => groups[k].length)
        .map((k) => (
          <section key={k} className={"kind k" + k}>
            <h2 className="relation-title">{labels[k]}</h2>
            <div className="chips">
              {groups[k].map((item) => badge(item, k))}
            </div>
          </section>
        ))}
      {groups[2].length > 0 && (
        <details open={full && indirect}>
          <summary>
            {labels[2]} ({groups[2].length})
          </summary>
          <p>
            Bu kelimeler birbirinin tanımında geçer. Anlamları bağlama göre
            değişebilir.
          </p>
          {groups[2].map((item) => badge(item, 2))}
        </details>
      )}
      {full && (
        <a className="action all" href={queryLink("d", dict.entries[id][0])}>
          Tanımlarda ara
        </a>
      )}
    </div>
  );
}
export default function Thesaurus({ id, similar }) {
  const { dict, wordLink } = useReader();
  if (id == null)
    return (
      <article className="intro">
        <span className="tag">ANLAM SÖZLÜĞÜ</span>
        <h2>Eş ve zıt anlamlılar</h2>
        <p>
          Bir kelime arayın veya anlam ilişkilerini keşfetmek için bir örnek
          seçin.
        </p>
        <div className="pairs">
          {["hızlı", "güzel", "mutlu", "büyük", "ak", "dost"].map((word) => {
            const opposite = connections(dict, dict.lookup.get(word))[0][0];
            return (
              <a key={word} href={queryLink("t", word)}>
                <b>{word}</b>
                <span>↔</span>
                {dict.entries[opposite.id][0]}
              </a>
            );
          })}
        </div>
      </article>
    );
  const [word, , defs] = dict.entries[id];
  return (
    <>
      <article className="thentry">
        <div className="row">
          <span className="tag">ANLAM SÖZLÜĞÜ</span>
          <Save id={id} label />
        </div>
        <h2>{word}</h2>
        <a className="action" href={wordLink(id)}>
          Sözlükte aç ({defs.length} anlam)
        </a>
        <Relations id={id} full />
      </article>
      {similar.length > 0 && (
        <>
          <div className="bar row">
            <h3>Benzer yazımlar</h3>
          </div>
          <Chips ids={similar} th />
        </>
      )}
    </>
  );
}
