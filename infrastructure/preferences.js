import { useState, useEffect } from "react";
export function usePreference(key, initial) {
  const [value, set] = useState(initial);
  const [ready, enable] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) {
        const v = JSON.parse(raw);
        if (
          Array.isArray(initial)
            ? Array.isArray(v)
            : typeof initial === typeof v
        )
          set(v);
      }
    } catch {}
    enable(true);
  }, [key]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
  }, [key, value, ready]);
  return [value, set];
}
