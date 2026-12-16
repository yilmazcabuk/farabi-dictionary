import { BookmarkIcon } from "@solar-icons/react/linear/bookmark";
import { BookmarkIcon as SavedIcon } from "@solar-icons/react/bold/bookmark";
import { ShuffleIcon } from "@solar-icons/react/linear/shuffle";
import { createContext, useContext } from "react";
import { link, queryLink } from "../application/routes.mjs";
export const Reader = createContext(null);
export const useReader = () => useContext(Reader);
export function play(el, frames, delay = 0) {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    el?.animate?.(frames, {
      duration: 245,
      delay,
      fill: "backwards",
      easing: "ease-out",
    });
}
export function Save({ id, label }) {
  const { saved, toggle } = useReader(),
    active = saved.includes(id);
  return (
    <button
      className={"save" + (active ? " saved" : "")}
      aria-label={active ? "Kaydı kaldır" : "Kaydet"}
      aria-pressed={active}
      onClick={(e) => {
        const frames = [
          { transform: "scale(.76)" },
          { transform: "scale(1.18)" },
          { transform: "none" },
        ];
        const button = e.currentTarget;
        toggle(id);
        requestAnimationFrame(() => {
          play(button.querySelector("svg"), frames);
          play(document.querySelector("#fav .count,#fav svg"), frames);
        });
      }}
    >
      {active ? <SavedIcon /> : <BookmarkIcon />}
      {label && (
        <span className="save-label">
          <span aria-hidden={active}>Kaydet</span>
          <span aria-hidden={!active}>Kaydedildi</span>
        </span>
      )}
    </button>
  );
}
export function Chips({ ids, th = false }) {
  const { dict, wordLink } = useReader();
  return (
    <div className="chips">
      {ids.map((id) => (
        <a
          className="chip"
          href={th ? queryLink("t", dict.entries[id][0]) : wordLink(id)}
          key={id}
        >
          {dict.entries[id][0]}
        </a>
      ))}
    </div>
  );
}
export function Bar({ children, action }) {
  const { route, preview } = useReader();
  return (
    <div className="bar row">
      {route.id != null ? (
        <h2 className="section-title">{children}</h2>
      ) : (
        <h3>{children}</h3>
      )}
      {action ?? (
        <button
          className="action"
          data-r=""
          onClick={() =>
            route.go(link(Math.floor(Math.random() * preview.count)))
          }
        >
          <ShuffleIcon />
          Rastgele kelime
        </button>
      )}
    </div>
  );
}
