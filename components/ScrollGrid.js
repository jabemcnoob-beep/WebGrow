import { useEffect, useRef } from "react";
import { subscribe, layoutPos, prefersReducedMotion, hasNavigated } from "@/lib/scroll";

const ease = (t) => 1 - Math.pow(1 - t, 3);

/**
 * A grid whose cards are "dealt" onto the page as you scroll: each one rises,
 * tips up from lying flat and settles, column by column. It is tied to the
 * scroll position rather than a timer, so it plays backwards when you scroll
 * up. Once a card has landed its inline styles are removed, so hover effects
 * work as usual. Transform + opacity only.
 *
 * Cards already on screen when the page opens can't be scrubbed (there is no
 * scroll to drive them). Arriving from another page they play the same move
 * once, on a timer; on a fresh load they are simply there.
 */
export default function ScrollGrid({ as: Tag = "div", className = "", children, tilt = 12, lift = 64, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let items = [], first = true;
    return subscribe({
      measure: () => {
        const kids = [...el.children];
        const pos = kids.map((k) => layoutPos(k));
        const cols = [...new Set(pos.map((p) => Math.round(p.left)))].sort((a, b) => a - b);
        const vh = window.innerHeight;
        items = kids.map((k, i) => {
          const col = cols.indexOf(Math.round(pos[i].left));
          // on screen without scrolling → timed entrance instead of a scrub
          const early = k.classList.contains("sg-pop") || (first && window.scrollY < 40 && pos[i].top < vh * 0.82);
          if (early && hasNavigated() && !k.classList.contains("sg-pop")) { k.style.animationDelay = `${col * 90}ms`; k.classList.add("sg-pop"); }
          return { el: k, top: pos[i].top, col, early, last: null };
        });
        first = false;
      },
      update: (y, vh) => {
        for (const it of items) {
          if (it.early) continue;
          // starts as the card's top enters the viewport; later columns start a beat later
          const p = Math.max(0, Math.min(1, (y + vh - it.top - it.col * 60) / (vh * 0.45)));
          const e = ease(p);
          const v = e >= 0.999 ? ""
            : `perspective(1200px) translate3d(0, ${((1 - e) * lift).toFixed(1)}px, 0) rotateX(${((1 - e) * tilt).toFixed(2)}deg) scale(${(0.93 + 0.07 * e).toFixed(4)})`;
          if (v === it.last) continue;
          it.last = v;
          it.el.style.transform = v;
          it.el.style.opacity = v ? Math.min(1, p * 2.4).toFixed(3) : "";
          it.el.classList.toggle("is-scrubbing", !!v);
        }
      },
    });
  }, [tilt, lift]);

  return <Tag ref={ref} className={`scroll-grid ${className}`} {...rest}>{children}</Tag>;
}
