import { useEffect, useRef } from "react";
import { subscribe, layoutPos, prefersReducedMotion } from "@/lib/scroll";

const ease = (t) => 1 - Math.pow(1 - t, 3);

/**
 * A column of cards that stack like a deck as you scroll: each card pins near
 * the top of the screen, and as the next one slides up over it, it shrinks
 * back a little and dims — so you always see where you are in the pile.
 *
 * Pinning is plain CSS `position: sticky` (set here per card); the script only
 * adds the shrink/dim. It switches on only when every card fits on screen
 * while pinned (otherwise a tall card's lower half could never be seen) — on
 * phones the cards simply rise into place one by one instead.
 */
export default function StackDeck({ children, className = "", offset = 92, step = 14 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let kids = [], tops = [], stacked = false, last = [];
    return subscribe({
      measure: () => {
        kids = [...el.children];
        const vh = window.innerHeight;
        const lastPin = offset + (kids.length - 1) * step;
        stacked = window.innerWidth > 900 && kids.every((k) => k.offsetHeight <= vh - lastPin - 24);
        el.classList.toggle("is-stacked", stacked);
        kids.forEach((k, i) => { k.style.top = stacked ? `${offset + i * step}px` : ""; });
        // natural (un-pinned) top of each card: container top + the cards and gaps above it
        const gap = parseFloat(getComputedStyle(el).rowGap) || 0;
        let acc = layoutPos(el).top;
        tops = kids.map((k) => { const t = acc; acc += k.offsetHeight + gap; return t; });
        last = kids.map(() => null);
      },
      update: (y, vh) => {
        kids.forEach((k, i) => {
          let v = "", dim = "";
          if (stacked) {
            if (i < kids.length - 1) {
              // 0 when the next card enters at the bottom, 1 when it has pinned on top of this one
              const pin = offset + (i + 1) * step;
              const p = Math.max(0, Math.min(1, (y + vh - tops[i + 1]) / (vh - pin)));
              if (p > 0.001) { v = `scale(${(1 - 0.06 * p).toFixed(4)})`; dim = (p * 0.5).toFixed(3); }
            }
          } else {
            const p = Math.max(0, Math.min(1, (y + vh - tops[i]) / (vh * 0.5)));
            const e = ease(p);
            if (e < 0.999) v = `translate3d(0, ${((1 - e) * 56).toFixed(1)}px, 0) scale(${(0.95 + 0.05 * e).toFixed(4)})`;
          }
          const key = v + dim;
          if (key === last[i]) return;
          last[i] = key;
          k.style.transform = v;
          k.style.setProperty("--dim", dim || "0");
        });
      },
    });
  }, [offset, step]);

  return <div ref={ref} className={`stack-deck ${className}`}>{children}</div>;
}
