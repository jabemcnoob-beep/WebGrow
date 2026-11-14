import { useEffect, useRef } from "react";
import { subscribe, layoutPos, prefersReducedMotion } from "@/lib/scroll";

const ease = (t) => 1 - Math.pow(1 - t, 3);

/**
 * Any block that grows into place as it scrolls into view: it starts a
 * little smaller and lower and reaches full size by the time it is a third
 * of the way up the screen. Scrubbed by scroll, transform + opacity only.
 */
export default function ScrollRise({ children, className = "", from = 0.9, lift = 50, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let top = 0, last = null;
    return subscribe({
      measure: () => { top = layoutPos(el).top; last = null; },
      update: (y, vh) => {
        const p = Math.max(0, Math.min(1, (y + vh - top) / (vh * 0.7)));
        const e = ease(p);
        const v = e >= 0.999 ? "" : `translate3d(0, ${((1 - e) * lift).toFixed(1)}px, 0) scale(${(from + (1 - from) * e).toFixed(4)})`;
        if (v === last) return;
        last = v;
        el.style.transform = v;
        el.style.opacity = v ? Math.min(1, p * 2.5).toFixed(3) : "";
      },
    });
  }, [from, lift]);

  return <div ref={ref} className={`scroll-rise ${className}`} {...rest}>{children}</div>;
}
