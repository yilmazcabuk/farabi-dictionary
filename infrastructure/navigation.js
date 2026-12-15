import { useState, useEffect, useRef } from "react";
import { parseRoute } from "../application/routes.mjs";
export function useRoute(initialId) {
  const [hash, route] = useState(initialId == null ? "" : "#w/" + initialId);
  const [limit, setLimit] = useState(30);
  const [typing, type] = useState(false);
  const last = useRef(30);
  const pendingScroll = useRef(null);
  last.current = limit;
  useEffect(() => {
    const prev = history.scrollRestoration;
    history.scrollRestoration = "manual";
    function restore() {
      const id = location.pathname.match(/^\/kelime\/.*-(\d+)$/)?.[1];
      route(location.hash || (id ? "#w/" + id : ""));
      type(false);
      setLimit(history.state?.count || 30);
      pendingScroll.current = history.state?.offset || 0;
    }
    restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      history.scrollRestoration = prev;
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, []);
  function restoreScroll() {
    if (pendingScroll.current == null) return;
    scrollTo(0, pendingScroll.current);
    pendingScroll.current = null;
  }
  function savePosition() {
    history.replaceState(
      { count: last.current, offset: scrollY },
      "",
      location.href,
    );
  }
  function go(to, live = false) {
    pendingScroll.current = null;
    if (to.startsWith("/kelime/")) {
      savePosition();
      location.assign(to);
      return;
    }
    if (initialId != null && to === "#") {
      location.assign("/");
      return;
    }
    if (to.startsWith("#w/") && location.pathname !== "/") {
      location.assign("/" + to);
      return;
    }
    to = "/" + to;
    if (!live || !history.state?.editing) {
      savePosition();
      history.pushState({ editing: live }, "", to);
    } else history.replaceState({ editing: true }, "", to);
    type(live);
    route(to.slice(1));
    setLimit(30);
    if (!live) scrollTo(0, 0);
  }
  function follow(e) {
    if (
      e.target.closest('a[href^="/kelime/"]') &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey &&
      !e.altKey
    ) {
      savePosition();
      return;
    }
    const a = e.target.closest('a[href^="#"],a[href^="/#"],a[href="/"]');
    if (!a || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    go(a.getAttribute("href").replace(/^\//, "") || "#");
  }
  const parsed = parseRoute(hash);
  if (initialId != null && /^#[qdp][/]$/.test(hash)) parsed.id = initialId;
  return {
    ...parsed,
    go,
    restoreScroll,
    follow,
    typing,
    limit,
    more: () => setLimit((n) => n + 30),
  };
}
