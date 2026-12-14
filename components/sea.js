import { useEffect } from "react";
export function useSea(ref, home) {
  useEffect(() => {
    if (!home) return;
    const el = ref.current,
      calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (!el || calm.matches || document.hidden) return;
    const w = el.clientWidth,
      h = el.clientHeight,
      phone = w <= 720;
    const path = () => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      el.appendChild(p);
      return p;
    };
    const glints = Array.from({ length: 42 }, (_, i) => {
      const p = path(),
        depth = ((i * 37) % 67) / 67,
        x = w * (0.04 + 0.92 * (((i * 43) % 71) / 71)),
        y = h - (0.01 + 0.131 * depth) * Math.min(h, w * 0.35);
      const len = (4 + (i % 16)) * (phone ? 0.6 : 1);
      p.setAttribute(
        "d",
        "M" + (x - len) + " " + y + "q" + len + " 1 " + 2 * len + " -.3",
      );
      p.setAttribute("stroke-width", 0.7 + (1 - depth) * 0.95);
      return p;
    });
    const birds = Array.from({ length: 3 }, path);
    for (const b of birds) b.setAttribute("class", "gull");
    const start = performance.now();
    let frame,
      previous = -50;
    function stop() {
      cancelAnimationFrame(frame);
      el.replaceChildren();
    }
    function draw(now) {
      const t = (now - start) / 1000;
      if (t >= 4.85 || document.hidden || calm.matches) {
        stop();
        return;
      }
      frame = requestAnimationFrame(draw);
      if (now - previous < 30) return;
      previous = now;
      el.style.opacity = Math.max(0, Math.min(1, t * 2.5, (4.85 - t) * 1.6));
      glints.forEach((p, i) => {
        p.style.opacity = (
          0.78 *
          Math.pow((1 + Math.sin(t * (2.2 + (i % 4) * 0.45) + i * 4.13)) / 2, 3)
        ).toFixed(2);
      });
      birds.forEach((bird, i) => {
        const p = t / 4.85,
          beat =
            Math.sin(t * 5.5 + i * 2.7) * (0.52 + 0.48 * Math.cos(t * 2 + i)),
          span = (phone ? 6 : Math.min(w / 102, 16)) * (1 - i * 0.14);
        const x =
          w * ((phone ? 0.76 : 0.965) - p * (phone ? 0.45 : 0.208) + i * 0.038);
        const y = phone
          ? h -
            w * (0.155 + 0.025 * Math.sin(p * Math.PI)) +
            (i === 1 ? -7 : i * 3)
          : h *
            (0.35 - 0.17 * Math.sin(p * 2.2) + i * 0.069) *
            (w < 960 ? 0.75 : 1);
        bird.setAttribute(
          "transform",
          "translate(" +
            x +
            " " +
            (y + beat * 1.25) +
            ") rotate(" +
            4.6 * Math.sin(t + i) +
            ") scale(" +
            span +
            ")",
        );
        bird.setAttribute(
          "d",
          [-1, 1]
            .map(
              (side) =>
                "M0 .08Q" +
                0.34 * side +
                " " +
                (-0.34 + beat * 0.34) +
                " " +
                side +
                " " +
                (-0.18 + beat * 0.76) +
                "Q" +
                0.42 * side +
                " " +
                (-0.2 + beat * 0.42) +
                " 0 .24Z",
            )
            .join(""),
        );
      });
    }
    frame = requestAnimationFrame(draw);
    calm.addEventListener("change", stop);
    window.addEventListener("resize", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      stop();
      window.removeEventListener("resize", stop);
      document.removeEventListener("visibilitychange", stop);
      calm.removeEventListener("change", stop);
    };
  }, [home]);
}
