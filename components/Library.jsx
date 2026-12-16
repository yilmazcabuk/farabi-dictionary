import { CloseIcon } from "@solar-icons/react/linear/close";
import { LayersIcon } from "@solar-icons/react/linear/layers";
import { useRef, useEffect, useState, useReducer } from "react";
import { begin, review } from "../domain/review.mjs";
import { savedWords } from "../domain/dictionary.mjs";
import { useReader, Bar, play } from "./Shared";
import { Rows } from "./Results";
function Quiz({ deck, close }) {
  const { dict } = useReader();
  const [state, dispatch] = useReducer(review, deck, begin);
  const { cards, index, revealed, retry } = state,
    dialog = useRef(null),
    item = dict.entries[cards[index]];
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  useEffect(() => {
    const box = dialog.current;
    box.scrollTop = 0;
    box.querySelector(".primary")?.focus({ preventScroll: true });
    if (revealed)
      play(box, [
        { transform: "perspective(950px) rotateY(-8deg) scale(.978)" },
        { transform: "none" },
      ]);
  }, [state]);
  return (
    <dialog
      className="quiz"
      ref={dialog}
      onClose={close}
      aria-label="Kelime kartları"
    >
      <div className="row">
        <span className="tag">KELİME KARTLARI</span>
        <button
          id="exit"
          aria-label="Kapat"
          className="round"
          onClick={() => dialog.current.close()}
        >
          <CloseIcon />
        </button>
      </div>
      <progress value={index} max={cards.length} />
      {!item ? (
        <>
          <h3>Tur tamamlandı</h3>
          <p>
            {cards.length} kelimeden {cards.length - retry.length} tanesini
            bildiniz.
          </p>
          <button
            className="primary"
            id="again"
            onClick={() => dispatch("again")}
          >
            {retry.length
              ? "Tekrar çalış (" + retry.length + ")"
              : "Baştan başla"}
          </button>
        </>
      ) : (
        <>
          <small>
            {index + 1} / {cards.length}
          </small>
          <h2 key={index}>{item[0]}</h2>
          {revealed ? (
            <>
              <ol>
                {item[2].map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ol>
              <div className="row">
                <button
                  className="chip"
                  id="retry"
                  onClick={() => dispatch("retry")}
                >
                  Tekrar et
                </button>
                <button
                  className="primary"
                  id="know"
                  onClick={() => dispatch("know")}
                >
                  Bildim
                </button>
              </div>
            </>
          ) : (
            <button
              className="primary"
              id="reveal"
              onClick={() => dispatch("show")}
            >
              Anlamı göster
            </button>
          )}
        </>
      )}
    </dialog>
  );
}
export default function Library() {
  const { dict, saved } = useReader(),
    [filter, change] = useState(""),
    [sort, order] = useState("new"),
    [deck, study] = useState(null);
  const ids = savedWords(dict, saved, filter, sort),
    cards = ids.filter((i) => dict.entries[i][2].length);
  return (
    <>
      <Bar
        action={
          saved.length ? (
            <button
              className="primary"
              id="study"
              disabled={!cards.length}
              onClick={() => study(cards)}
            >
              <LayersIcon />
              Kartlarla çalış
            </button>
          ) : null
        }
      >
        Kaydedilenler <small>({saved.length})</small>
      </Bar>
      {!saved.length ? (
        <p>Bir kelimeyi burada görmek için Kaydet düğmesine dokunun.</p>
      ) : (
        <>
          <div className="filters">
            <input
              type="search"
              id="filter"
              aria-label="Kaydedilenlerde ara"
              placeholder="Kaydedilenlerde ara…"
              value={filter}
              onChange={(e) => change(e.target.value)}
            />
            <select
              id="sort"
              aria-label="Sıralama"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              <option value="new">Son eklenen</option>
              <option value="az">A – Z</option>
              <option value="old">İlk eklenen</option>
            </select>
          </div>
          {ids.length ? <Rows ids={ids} /> : <p>Eşleşen kelime bulunamadı.</p>}
        </>
      )}
      {deck && <Quiz deck={deck} close={() => study(null)} />}
    </>
  );
}
