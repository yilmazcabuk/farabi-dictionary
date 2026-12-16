import { ArrowRightIcon } from "@solar-icons/react/linear/arrow-right";
import { AltArrowDownIcon } from "@solar-icons/react/linear/alt-arrow-down";
import { LinkIcon } from "@solar-icons/react/linear/link";
import { TransferHorizontalIcon } from "@solar-icons/react/linear/transfer-horizontal";
import { useState } from "react";
import { comparisonSenses } from "../domain/thesaurus.mjs";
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
function Meaning({ id, initialSense, source }) {
  const { dict, wordLink } = useReader();
  const [word, , defs] = dict.entries[id];
  const primary = initialSense ?? (source?.[0] === id ? source[1] : 0);
  const [sense, choose] = useState(primary);
  return (
    <div className="sense">
      <a href={wordLink(id)}>{word}</a>
      {defs.length > 1 && (
        <select
          aria-label={word + " için anlam seç"}
          value={sense}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {defs.map((_, i) => (
            <option key={i} value={i}>
              {i + 1}. anlam
            </option>
          ))}
        </select>
      )}
      <p>{defs[sense] || "Kaynakta tanım bulunmuyor."}</p>
    </div>
  );
}
function Compare({ id, groups }) {
  const { dict } = useReader();
  const kinds = [1, 0, 4, 3, 2].filter((k) => groups[k].length);
  const [target, setTarget] = useState(groups[kinds[0]][0].id);
  const kind = kinds.find((k) => groups[k].some((x) => x.id === target));
  const { source } = groups[kind].find((x) => x.id === target);
  const pair = comparisonSenses(dict.entries[id][0], dict.entries[target][0]);
  return (
    <section className="compare">
      <label>
        Karşılaştır
        <select
          value={target}
          onChange={(e) => setTarget(Number(e.target.value))}
        >
          {kinds.map((k) => (
            <optgroup key={k} label={labels[k]}>
              {groups[k].map((x) => (
                <option key={x.id} value={x.id}>
                  {dict.entries[x.id][0]}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <small>{labels[kind]} · Anlamlar bağlama göre değişebilir.</small>
      <div className="contrast" key={target}>
        <Meaning id={id} initialSense={pair?.[0]} source={source} />
        <Meaning id={target} initialSense={pair?.[1]} source={source} />
      </div>
    </section>
  );
}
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
      {full && !empty && <Compare id={id} groups={groups} />}
      {!full && (
        <a className="compare-link" href={queryLink("t", dict.entries[id][0])}>
          <TransferHorizontalIcon />
          Anlamları karşılaştır <ArrowRightIcon />
        </a>
      )}
      {groups[2].length > 0 && (
        <details open={full && indirect}>
          <summary>
            <LinkIcon />
            {labels[2]}
            <span className="relation-count">{groups[2].length}</span>
            <AltArrowDownIcon />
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
          Bir kelime arayın, ardından ilişkili kelimelerin anlamlarını yan yana
          karşılaştırın.
        </p>
        <div className="pairs">
          {["hızlı", "güzel", "ağır", "açık", "ince", "güç"].map((word) => {
            const opposite = connections(dict, dict.lookup.get(word))[0][0];
            return (
              <a key={word} href={queryLink("t", word)}>
                <b>{word}</b>
                <TransferHorizontalIcon />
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
