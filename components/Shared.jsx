import { createContext, useContext } from "react";
import { link, queryLink } from "../application/routes.mjs";
export const Reader = createContext(null);
export const useReader = () => useContext(Reader);
export function Icon({ path }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
export const mark = "M6 3h12v18l-6-4-6 4z";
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
        play(e.currentTarget.querySelector("svg"), frames);
        toggle(id);
        requestAnimationFrame(() =>
          play(document.querySelector("#fav .count,#fav svg"), frames),
        );
      }}
    >
      <Icon path={mark} />
      {label && (active ? "Kaydedildi" : "Kaydet")}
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
          <Icon path="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2q3 0 5-3M14 9q2-3 5-3h2m-3-3 3 3-3 3" />
          Rastgele kelime
        </button>
      )}
    </div>
  );
}
