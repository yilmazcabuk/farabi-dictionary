import { useEffect, useState } from "react";
import { wordPath } from "../application/seo.mjs";
import { link } from "../application/routes.mjs";
import { Save, Icon, Bar, useReader } from "./Shared";
const tiles = [
  [
    "meltem",
    "M2 8h12a3 3 0 1 0-3-3M1 12h18a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3",
  ],
  [
    "gün batımı",
    "M2 15h20M5 18h14M8 21h8M6 15a6 6 0 0 1 12 0M12 2v3M4 6l2 2M20 6l-2 2",
  ],
  ["pusula", "M12 2a10 10 0 1 0 .01 0M17 7l-3 7-7 3 3-7zM10 10l4 4"],
];
export default function Home({ recent, clear }) {
  const { preview } = useReader();
  const [today, setDate] = useState(() => new Date(preview.date + "T12:00:00"));
  useEffect(() => setDate(new Date()), []);
  const day = Math.floor(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000,
  );
  const [id, word, definition] =
    preview.days[
      (((day - 20801) % preview.days.length) + preview.days.length) %
        preview.days.length
    ];
  return (
    <>
      <div className="spread">
        <article className="feature">
          <span className="glints" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <img
            className="book"
            alt=""
            src="/book.svg"
            width="430"
            height="430"
            fetchPriority="low"
          />
          <section>
            <div className="tag">
              <Icon path="M12 2q0 10 10 10-10 0-10 10 0-10-10-10Q12 12 12 2Z" />
              GÜNÜN KELİMESİ{" "}
              <time>
                {today.toLocaleDateString("tr", {
                  day: "numeric",
                  month: "long",
                })}
              </time>
            </div>
            <h2>
              <a href={preview.publicLinks ? wordPath(id, word) : link(id)}>
                {word}
              </a>
            </h2>
            <p>{definition}</p>
            <Save id={id} label />
          </section>
        </article>
        <aside>
          <Bar>Keşfet</Bar>
          <div className="deck">
            {tiles.map(([name, path], index) => {
              const [i, , , count] = preview.tiles[index];
              return (
                <a
                  className="tile"
                  key={name}
                  href={preview.publicLinks ? wordPath(i, name) : link(i)}
                >
                  <Icon path={path} />
                  <span>
                    {name}
                    <small>{count} anlam</small>
                  </span>
                </a>
              );
            })}
          </div>
        </aside>
      </div>
      {recent.length > 0 && (
        <>
          <Bar
            action={
              <button className="action" id="forget" onClick={clear}>
                Geçmişi temizle
              </button>
            }
          >
            Son bakılanlar
          </Bar>
          <div className="chips">
            {recent.map(([id, word]) => (
              <a
                className="chip"
                href={
                  preview.publicLinks && !preview.missing.includes(id)
                    ? wordPath(id, word)
                    : link(id)
                }
                key={id}
              >
                {word}
              </a>
            ))}
          </div>
        </>
      )}
    </>
  );
}
