"use client";
import { useEffect, useMemo, useState, useLayoutEffect } from "react";
import { readerSlice } from "../application/entrySlice.mjs";
import { wordPath } from "../application/seo.mjs";
import { link } from "../application/routes.mjs";
import { selectPage, destination } from "../application/selectPage.mjs";
import { Reader } from "./Shared";
import Header, { Search } from "./Header";
import Home from "./Home";
import Library from "./Library";
import Entry from "./Entry";
import About from "./About";
import Thesaurus from "./Thesaurus";
import { Results } from "./Results";
export default function Dictionary({
  preview,
  initial,
  load,
  loadEntry,
  loadExample,
  usePreference,
  useRoute,
}) {
  const [slice, changeSlice] = useState(initial);
  const route = useRoute(initial?.id),
    [dict, set] = useState(null),
    [failed, fail] = useState(false);
  const [dark, theme] = usePreference("night", false),
    [saved, save] = usePreference("farabi", []),
    [recent, remember] = usePreference("recent", []);
  const [mounted, ready] = useState(false);
  useEffect(() => ready(true), []);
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
  const isWord = route.id != null && route.id < preview.count;
  const compact = useMemo(
    () => (slice && slice.id === route.id ? readerSlice(slice) : null),
    [slice, route.id],
  );
  const single = preview.publicLinks && isWord;
  const needed =
    requested ||
    (!atHome && !single) ||
    (atHome &&
      recent.some((id, i) => labels[i]?.[0] !== id || !labels[i]?.[1]));
  const active = dict ?? compact;
  const wordLink = (id) => {
    const row = active?.entries[id];
    return preview.publicLinks && row?.[2].length
      ? wordPath(id, row[0])
      : link(id);
  };
  useEffect(() => {
    if (!single || active) return;
    let cancelled = false;
    loadEntry(route.id)
      .then((data) => {
        if (!cancelled) changeSlice(data);
      })
      .catch(() => {
        if (!cancelled) request(true);
      });
    return () => {
      cancelled = true;
    };
  }, [route.id, single, active, loadEntry]);
  useEffect(() => {
    if (single && active && location.hash.startsWith("#w/")) {
      const target = wordLink(route.id);
      if (target.startsWith("/")) {
        history.replaceState({}, "", target);
        document.title = active.entries[route.id][0] + " ne demek? | Farabi";
      }
    }
  }, [single, active, route.id]);

  useEffect(() => {
    if (!mounted) return;
    if (active)
      storeLabels(
        recent.map((id) => [
          id,
          active.entries[id]?.[0] ?? labels.find(([n]) => n === id)?.[1],
        ]),
      );
    else if (!recent.length && labels.length) storeLabels([]);
  }, [recent, active, mounted]);
  useEffect(() => {
    if (needed && !dict)
      load()
        .then(set)
        .catch(() => fail(true));
  }, [needed, dict, load]);
  const page = useMemo(
    () => (atHome ? { name: "home" } : selectPage(active, route)),
    [active, route.scope, route.query, route.id, route.library, route.letter],
  );
  const home = atHome && !initial;
  useLayoutEffect(() => {
    if (home && /^#w[/][0-9]+$/.test(location.hash)) return;
    document.documentElement.classList.remove("inside", "opening-word");
    document.body.classList.toggle("inside", !home);
  }, [home]);
  useLayoutEffect(() => {
    // Keep the theme set by the head script until preferences have loaded.
    if (mounted) document.documentElement.classList.toggle("dark", dark);
  }, [mounted, dark]);
  // Back can arrive before the dictionary and its result rows are ready.
  useLayoutEffect(() => {
    if (page.name !== "loading") route.restoreScroll();
  });
  useEffect(() => {
    point(-1);
    if (mounted && page.name === "entry")
      remember((prev) =>
        [page.id, ...prev.filter((i) => i !== page.id)].slice(0, 10),
      );
  }, [page, mounted]);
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
      navigate(url);
    }
  }, [pending, page, dict]);
  function navigate(url) {
    const id = url?.match(/^#w[/](\d+)$/)?.[1];
    if (id && wordLink(+id).startsWith("/")) {
      route.go(wordLink(+id));
      return;
    }
    if (url) route.go(url);
  }
  function submit() {
    if (!dict) {
      queue({ query: route.query, scope: route.scope });
      return;
    }

    const url = destination(dict, route.scope, page, cursor);
    navigate(url);
  }
  function content() {
    switch (page.name) {
      case "entry":
        return (
          <Entry
            key={page.id}
            id={page.id}
            initialExample={compact?.example}
            loadExample={loadExample}
          />
        );
      case "library":
        return <Library />;
      case "thesaurus":
        return <Thesaurus key={page.id} {...page} />;
      case "results":
        return <Results {...page} cursor={cursor} />;
      case "home":
        if (!preview.days) return <a href="/">Sözlük</a>;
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
        dict: active,
        wordLink,
        route,
        saved,
        toggle,
        preview,
        prepare: () => request(true),
      }}
    >
      <div className={home ? "" : "inside"} onClick={route.follow}>
        <Header dark={dark} toggleTheme={() => theme(!dark)} />
        <main className={isWord ? "entry-main" : undefined}>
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
