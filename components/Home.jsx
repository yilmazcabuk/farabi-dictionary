import { WindIcon } from "@solar-icons/react/linear/wind";
import { SunsetIcon } from "@solar-icons/react/linear/sunset";
import { CompassIcon } from "@solar-icons/react/linear/compass";
import { StarsMinimalisticIcon } from "@solar-icons/react/linear/stars-minimalistic";
import { useEffect, useState } from "react";
import { wordPath } from "../application/seo.mjs";
import { link } from "../application/routes.mjs";
import { Save, Bar, useReader } from "./Shared";
const tiles = [
  ["meltem", WindIcon],
  ["gün batımı", SunsetIcon],
  ["pusula", CompassIcon],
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
              <StarsMinimalisticIcon />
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
            {tiles.map(([name, TileIcon], index) => {
              const [i, , , count] = preview.tiles[index];
              return (
                <a
                  className="tile"
                  key={name}
                  href={preview.publicLinks ? wordPath(i, name) : link(i)}
                >
                  <TileIcon />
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
