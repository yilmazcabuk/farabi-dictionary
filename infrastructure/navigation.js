import { useState, useEffect, useRef } from "react";
import { parseRoute } from "../application/routes.mjs";
export function useRoute() {
  const [hash, route] = useState("");
  const [limit, setLimit] = useState(30);
  const [typing, type] = useState(false);
  const last = useRef(30);
  last.current = limit;
  useEffect(() => {
    const prev = history.scrollRestoration;
    history.scrollRestoration = "manual";
    function restore() {
      route(location.hash);
      type(false);
      setLimit(history.state?.count || 30);
      const y = history.state?.offset || 0;
      requestAnimationFrame(() => scrollTo(0, y));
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
  function go(to, live = false) {
    if (!live || !history.state?.editing) {
      history.replaceState(
        { count: last.current, offset: scrollY },
        "",
        location.href,
      );
      history.pushState({ editing: live }, "", to);
    } else history.replaceState({ editing: true }, "", to);
    type(live);
    route(to);
    setLimit(30);
    if (!live) scrollTo(0, 0);
  }
  function follow(e) {
    const a = e.target.closest('a[href^="#"],a[data-entry]');
    if (!a || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    go(a.dataset.entry ? "#w/" + a.dataset.entry : a.getAttribute("href"));
  }
  return {
    ...parseRoute(hash),
    go,
    follow,
    typing,
    limit,
    more: () => setLimit((n) => n + 30),
  };
}
