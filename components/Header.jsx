import { BookmarkIcon } from "@solar-icons/react/linear/bookmark";
import { BookIcon } from "@solar-icons/react/linear/book";
import { TransferHorizontalIcon } from "@solar-icons/react/linear/transfer-horizontal";
import { SunIcon } from "@solar-icons/react/linear/sun";
import { MoonStarsIcon } from "@solar-icons/react/linear/moon-stars";
import { MagnifierIcon } from "@solar-icons/react/linear/magnifier";
import { CloseIcon } from "@solar-icons/react/linear/close";
import { useEffect, useRef } from "react";
import { useReader } from "./Shared";
import { useSea } from "./sea";
import { queryLink } from "../application/routes.mjs";
const choices = {
  q: ["Kelimelerde", "Kelime veya deyim ara…"],
  t: ["Eş ve zıt anlam", "Eş veya zıt anlamını ara…"],
  p: ["Söz öbeklerinde", "Bir kelime yazın…"],
  d: ["Tanımlarda", "Tanımlarda ara…"],
};
export default function Header({ dark, toggleTheme }) {
  const { saved, route } = useReader();
  const active = (id) =>
    id === (route.library ? "fav" : route.scope === "t" ? "th" : "home")
      ? "active"
      : "";
  return (
    <header>
      <nav>
        <a className="brand" href="/">
          <svg viewBox="0 0 40 40" strokeWidth="2.3">
            <path d="M20 33Q11 28 3 30V9L7 9M20 33Q29 28 37 30V9H33M20 31Q15 25 8 25V4Q15 5 20 11Q25 5 32 4V25Q25 25 20 31V11" />
          </svg>
          Farabi
        </a>
        <a id="home" className={active("home")} href="/">
          <BookIcon />
          Sözlük
        </a>
        <a id="th" className={active("th")} href="/#t/">
          <TransferHorizontalIcon />
          Eş ve zıt anlam
        </a>
        <a id="fav" className={active("fav")} href="/#saved">
          <BookmarkIcon />
          Kaydedilenler
          {saved.length > 0 && <span className="count">{saved.length}</span>}
        </a>
        <button
          className="round"
          id="theme"
          aria-label="Temayı değiştir"
          onClick={toggleTheme}
        >
          {dark ? <SunIcon /> : <MoonStarsIcon />}
        </button>
      </nav>
    </header>
  );
}
export function Search({ home, submit, cursor, move }) {
  const { route, prepare } = useReader(),
    { scope, query, go } = route;
  const sea = useRef(null),
    input = useRef(null);
  useSea(sea, home);
  function edit(s, t) {
    go(queryLink(s, t), true);
  }
  function clear() {
    go(scope === "t" ? "#t/" : "#");
    input.current.focus();
  }
  useEffect(() => {
    const keys = (e) => {
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.target.closest("input,select") &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        input.current.select();
        input.current.focus();
      }
    };
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  }, []);
  return (
    <>
      <div className="hero">
        {home && (
          <>
            <img
              alt=""
              className="panorama"
              width="1150"
              height="404"
              src="/bosphorus.svg"
              fetchPriority="high"
            />
            <svg id="sea" ref={sea} aria-hidden="true" />
            <div className="mast">
              <h1>Büyük Türkçe Sözlük</h1>
              <div className="meta">
                72.855 madde <em>✦</em> 98.076 tanım
              </div>
            </div>
          </>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) {
              submit();
              input.current.blur();
            } else input.current.focus();
          }}
        >
          <MagnifierIcon />
          <input
            ref={input}
            onFocus={prepare}
            aria-label="Sözlükte ara"
            autoComplete="off"
            aria-controls="view"
            aria-activedescendant={cursor < 0 ? undefined : "choice" + cursor}
            placeholder={choices[scope][1]}
            value={query}
            onChange={(e) => edit(scope, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") clear();
              if (["ArrowDown", "ArrowUp"].includes(e.key) && query) {
                e.preventDefault();
                move(e.key === "ArrowDown" ? 1 : -1);
              }
            }}
          />
          <button
            type="button"
            hidden={!query}
            id="clear"
            aria-label="Temizle"
            onClick={clear}
          >
            <CloseIcon />
          </button>
          <select
            id="scope"
            aria-label="Arama alanı"
            value={scope}
            onChange={(e) => {
              edit(e.target.value, query);
              // The picker returns focus to the select as it closes.
              requestAnimationFrame(() => input.current?.focus());
            }}
          >
            {Object.entries(choices).map(([id, [text]]) => (
              <option key={id} value={id}>
                {text}
              </option>
            ))}
          </select>
          <button>Ara</button>
        </form>
      </div>
      <div id="letters">
        {Array.from("ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ", (c) => (
          <a
            key={c}
            className={route.letter === c ? "active" : ""}
            href={"#l/" + c}
          >
            {c}
          </a>
        ))}
      </div>
    </>
  );
}
