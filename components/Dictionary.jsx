"use client";
import { useEffect, useMemo, useState, useLayoutEffect } from "react";
import { selectPage, destination } from "../application/selectPage.mjs";
import { Reader } from "./Shared";
import Header, { Search } from "./Header";
import Home from "./Home";
import Library from "./Library";
import Entry from "./Entry";
import About from "./About";
import Thesaurus from "./Thesaurus";
import { Results } from "./Results";
export default function Dictionary({ preview, load, usePreference, useRoute }) {
  const route = useRoute(),
    [dict, set] = useState(null),
    [failed, fail] = useState(false);
  const [dark, theme] = usePreference("night", false),
    [saved, save] = usePreference("farabi", []),
    [recent, remember] = usePreference("recent", []);
  const [cursor, point] = useState(-1);
  const [requested, request] = useState(false);
  const [pending, queue] = useState(null);
  const atHome =
    !route.library &&
    !route.letter &&
    route.id == null &&
    !route.query.trim() &&
    route.scope !== "t";
  const [labels, storeLabels] = usePreference("recent-labels", []);
  const needed =
    requested || !atHome || recent.some((id, i) => labels[i]?.[0] !== id);
  useEffect(() => {
    if (dict) storeLabels(recent.map((id) => [id, dict.entries[id]?.[0]]));
    else if (!recent.length && labels.length) storeLabels([]);
  }, [recent, dict]);
  useEffect(() => {
    if (needed && !dict)
      load()
        .then(set)
        .catch(() => fail(true));
  }, [needed, dict, load]);
  const page = useMemo(
    () => (atHome ? { name: "home" } : selectPage(dict, route)),
    [dict, route.scope, route.query, route.id, route.library, route.letter],
  );
  const home = atHome;
  useLayoutEffect(() => {
    document.body.classList.toggle("inside", !home);
    document.body.classList.toggle("dark", dark);
  }, [home, dark]);
  useEffect(() => {
    point(-1);
    if (page.name === "entry")
      remember((prev) =>
        [page.id, ...prev.filter((i) => i !== page.id)].slice(0, 10),
      );
  }, [page]);
  useEffect(() => {
    if (cursor >= 0)
      document
        .getElementById("choice" + cursor)
        ?.scrollIntoView({ block: "nearest" });
  }, [cursor]);
  function toggle(id) {
    save((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  }
  function move(delta) {
    if (page.ids?.length)
      point((n) =>
        Math.min(route.limit - 1, page.ids.length - 1, Math.max(0, n + delta)),
      );
  }
  useEffect(() => {
    if (!pending) return;
    if (
      pending.query !== route.query ||
      pending.scope !== route.scope ||
      atHome
    ) {
      queue(null);
      return;
    }
    if (dict) {
      queue(null);
      const url = destination(dict, route.scope, page, -1);
      if (url) route.go(url);
    }
  }, [pending, page, dict]);
  function submit() {
    if (!dict) {
      queue({ query: route.query, scope: route.scope });
      return;
    }

    const url = destination(dict, route.scope, page, cursor);
    if (url) route.go(url);
  }
  function content() {
    switch (page.name) {
      case "entry":
        return <Entry key={page.id} id={page.id} />;
      case "library":
        return <Library />;
      case "thesaurus":
        return <Thesaurus key={page.id} {...page} />;
      case "results":
        return <Results {...page} cursor={cursor} />;
      case "home":
        return (
          <Home
            recent={recent.flatMap((id, i) => {
              const name =
                dict?.entries[id]?.[0] ??
                (labels[i]?.[0] === id ? labels[i][1] : null);
              return name ? [[id, name]] : [];
            })}
            clear={() => remember([])}
          />
        );
      default:
        return failed ? (
          <button onClick={() => location.reload()}>
            Sözlük yüklenemedi. Yeniden dene
          </button>
        ) : (
          "Sözlük yükleniyor…"
        );
    }
  }
  return (
    <Reader.Provider
      value={{
        dict,
        route,
        saved,
        toggle,
        preview,
        prepare: () => request(true),
      }}
    >
      <div onClick={route.follow}>
        <Header dark={dark} toggleTheme={() => theme(!dark)} />
        <main>
          <Search home={home} submit={submit} move={move} cursor={cursor} />
          <div
            id="view"
            className={route.typing ? "typing" : ""}
            aria-live="polite"
          >
            {content()}
          </div>
        </main>
        <About />
      </div>
    </Reader.Provider>
  );
}
